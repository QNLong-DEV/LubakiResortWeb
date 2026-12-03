package com.lubaki.booking.service.impl;

import com.lubaki.booking.dto.BookingCancellationResponse;
import com.lubaki.booking.dto.CancelBookingRequest;
import com.lubaki.booking.dto.CancellationQuoteResponse;
import com.lubaki.booking.dto.NoShowRequest;
import com.lubaki.account.entity.Account;
import com.lubaki.booking.entity.Booking;
import com.lubaki.booking.entity.BookingCancellation;
import com.lubaki.payment.entity.Invoice;
import com.lubaki.voucher.entity.Voucher;
import com.lubaki.account.enums.AccountRole;
import com.lubaki.account.enums.AccountStatus;
import com.lubaki.booking.enums.BookingStatus;
import com.lubaki.payment.enums.InvoiceStatus;
import com.lubaki.payment.enums.InvoiceType;
import com.lubaki.booking.enums.RefundStatus;
import com.lubaki.booking.event.BookingChangedEvent;
import com.lubaki.account.repository.AccountRepository;
import com.lubaki.booking.repository.BookingCancellationRepository;
import com.lubaki.booking.repository.BookingRepository;
import com.lubaki.payment.repository.InvoiceRepository;
import com.lubaki.voucher.repository.VoucherRepository;
import com.lubaki.booking.service.BookingCancellationService;
import com.lubaki.activitylog.service.ActivityLogManagerService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class BookingCancellationServiceImpl implements BookingCancellationService {

    private static final String NO_SHOW_REASON = "Khách không đến";
    private static final String OTHER_REASON = "Lý do khác";
    private static final String REFUND_PROCESSING_TIME = "5–10 ngày";
    private static final BigDecimal HUNDRED = BigDecimal.valueOf(100);
    private static final BigDecimal STANDARD_PENALTY_PERCENT = BigDecimal.valueOf(50);
    private static final BigDecimal FULL_PENALTY_PERCENT = BigDecimal.valueOf(100);
    // Hệ thống chỉ có hai vai trò: khách hàng và nhân viên quản lý (đã bỏ role STAFF)
    private static final Set<AccountRole> STAFF_ROLES = Set.of(AccountRole.MANAGER);
    private static final Set<BookingStatus> CANCELLABLE_STATUSES = Set.of(BookingStatus.PENDING, BookingStatus.CONFIRMED);

    private final BookingCancellationRepository cancellationRepository;
    private final BookingRepository bookingRepository;
    private final AccountRepository accountRepository;
    private final VoucherRepository voucherRepository;
    private final InvoiceRepository invoiceRepository;
    private final ActivityLogManagerService activityLogManagerService;
    private final ApplicationEventPublisher eventPublisher;

    /**
     * Tài khoản quản lý ghi nhận thao tác. Có truyền ID thì ID đó phải là tài khoản quản lý;
     * không truyền thì dùng tài khoản quản lý đang hoạt động đầu tiên, vì phân hệ quản lý chưa có
     * đăng nhập phía server (hạng mục K1). Khi có đăng nhập, thay bằng tài khoản trong phiên.
     */
    private Account resolveManager(Integer accountId) {
        if (accountId != null) {
            return accountRepository.findById(accountId)
                    .filter(account -> STAFF_ROLES.contains(account.getRole()))
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Chỉ nhân viên quản lý mới được ghi nhận khách không đến."));
        }
        return accountRepository.findFirstByRoleAndStatusOrderByIdAsc(AccountRole.MANAGER, AccountStatus.ACTIVE)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Không có tài khoản quản lý đang hoạt động để ghi nhận."));
    }

    @Override
    @Transactional(readOnly = true)
    public CancellationQuoteResponse previewCancellation(Integer bookingId, Integer accountId) {
        Booking booking = findOwnedCancellableBooking(bookingId, accountId);
        CancellationCalculation calc = calculateCancellation(booking);
        return new CancellationQuoteResponse(
                booking.getId(),
                calc.checkIn(),
                calc.daysBeforeCheckIn(),
                calc.tierId(),
                calc.paymentState(),
                calc.orderTotal(),
                calc.paidAmount(),
                calc.penaltyPercent(),
                calc.penaltyAmount(),
                calc.refundAmount(),
                calc.refundStatus(),
                REFUND_PROCESSING_TIME,
                calc.payerBankName(),
                calc.payerAccountLast4(),
                calc.payerAccountHolder()
        );
    }

    @Override
    @Transactional
    public BookingCancellationResponse cancelByCustomer(Integer bookingId, CancelBookingRequest request) {
        String reason = request.reason().trim();
        String note = request.note() == null || request.note().isBlank() ? null : request.note().trim();
        if (OTHER_REASON.equals(reason) && note == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng nhập thông tin bổ sung cho lý do hủy phòng.");
        }

        Booking booking = findOwnedCancellableBooking(bookingId, request.accountId());
        BookingStatus oldStatus = booking.getStatus();
        CancellationCalculation calc = calculateCancellation(booking);

        BookingCancellation cancellation = new BookingCancellation();
        cancellation.setBooking(booking);
        cancellation.setCancelledBy(booking.getAccount());
        cancellation.setReason(reason);
        cancellation.setNote(note);
        cancellation.setPenaltyPercent(calc.penaltyPercent());
        cancellation.setPenaltyAmount(calc.penaltyAmount());
        cancellation.setPaidAmount(calc.paidAmount());
        cancellation.setRefundAmount(calc.refundAmount());
        cancellation.setRefundStatus(calc.refundStatus());

        booking.setStatus(BookingStatus.CANCELLED);
        // Tiền đã trả được hoàn qua BookingCancellations: hóa đơn chênh lệch sửa đơn còn mở không còn hiệu lực
        invoiceRepository.cancelOpenAdjustments(booking.getId());
        eventPublisher.publishEvent(BookingChangedEvent.of(booking, oldStatus, BookingStatus.CANCELLED,
                BookingChangedEvent.Type.CANCELLED, BookingChangedEvent.Actor.CUSTOMER));

        // QTB-01: đơn đã hủy không tính là đã dùng voucher nên trả lại một lượt.
        Voucher voucher = booking.getVoucher();
        if (voucher != null && BookingStatus.VOUCHER_USED.contains(oldStatus)) {
            voucherRepository.releaseUsage(voucher.getId());
        }

        // Email xác nhận hủy (kèm phiếu nếu đơn đã thanh toán) gửi sau khi commit, xem BookingMailListener
        BookingCancellation saved = cancellationRepository.save(cancellation);
        return BookingCancellationResponse.from(saved);
    }

    private Booking findOwnedCancellableBooking(Integer bookingId, Integer accountId) {
        if (accountId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thiếu tài khoản (accountId).");
        }
        // BM-06: đơn của người khác trả 404 để không lộ thông tin
        Booking booking = bookingRepository.findById(bookingId)
                .filter(b -> b.getAccount() != null && b.getAccount().getId().equals(accountId))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy đơn đặt phòng #" + bookingId + " trong tài khoản của bạn."));
        if (!CANCELLABLE_STATUSES.contains(booking.getStatus())
                || cancellationRepository.existsByBooking_Id(bookingId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Đơn này không còn ở trạng thái có thể hủy.");
        }
        LocalDate checkIn = cancellationRepository.findEarliestCheckIn(bookingId);
        if (checkIn == null || LocalDate.now().isAfter(checkIn)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Đơn đã quá ngày check-in nên không thể tự hủy.");
        }
        return booking;
    }

    private CancellationCalculation calculateCancellation(Booking booking) {
        LocalDate checkIn = cancellationRepository.findEarliestCheckIn(booking.getId());
        long daysBeforeCheckIn = Math.max(0, ChronoUnit.DAYS.between(LocalDate.now(), checkIn));

        String tierId;
        BigDecimal tierPenaltyPercent;
        if (daysBeforeCheckIn >= 7) {
            tierId = "EARLY";
            tierPenaltyPercent = BigDecimal.ZERO;
        } else if (daysBeforeCheckIn >= 3) {
            tierId = "STANDARD";
            tierPenaltyPercent = STANDARD_PENALTY_PERCENT;
        } else {
            tierId = "LATE";
            tierPenaltyPercent = FULL_PENALTY_PERCENT;
        }

        List<Invoice> invoices = invoiceRepository.findByBooking_IdInOrderByIdAsc(List.of(booking.getId()));
        Invoice bookingInvoice = invoices.stream()
                .filter(i -> i.getInvoiceType() == InvoiceType.BOOKING)
                .findFirst()
                .orElse(null);

        BigDecimal orderTotal = invoices.isEmpty()
                ? (booking.getTotalOfBooking() != null ? booking.getTotalOfBooking() : BigDecimal.ZERO)
                : invoices.stream().map(Invoice::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal paidSum = invoices.stream()
                .filter(i -> i.getStatus() == InvoiceStatus.PAID)
                .map(Invoice::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // PAID: đã thu tiền (VNPay hoặc nhân viên xác nhận); UNPAID: chưa thanh toán nên không phạt, không hoàn
        String paymentState = paidSum.signum() > 0 ? "PAID" : "UNPAID";
        BigDecimal paidAmount = paidSum.signum() > 0 ? paidSum : BigDecimal.ZERO;

        boolean hasPayment = !"UNPAID".equals(paymentState);
        BigDecimal penaltyPercent = hasPayment ? tierPenaltyPercent : BigDecimal.ZERO;
        BigDecimal penaltyAmount = hasPayment
                ? orderTotal.multiply(penaltyPercent).divide(HUNDRED, 0, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;
        BigDecimal refundAmount = paidAmount.subtract(penaltyAmount).max(BigDecimal.ZERO);

        RefundStatus refundStatus = refundAmount.signum() > 0 ? RefundStatus.PENDING : RefundStatus.NOT_REQUIRED;

        String payerBankName = "PAID".equals(paymentState) && bookingInvoice != null ? bookingInvoice.getPayerBankName() : null;
        String payerAccountLast4 = "PAID".equals(paymentState) && bookingInvoice != null ? bookingInvoice.getPayerAccountLast4() : null;
        String payerAccountHolder = "PAID".equals(paymentState) && bookingInvoice != null ? bookingInvoice.getPayerAccountHolder() : null;

        return new CancellationCalculation(
                checkIn,
                daysBeforeCheckIn,
                tierId,
                paymentState,
                orderTotal,
                paidAmount,
                penaltyPercent,
                penaltyAmount,
                refundAmount,
                refundStatus,
                payerBankName,
                payerAccountLast4,
                payerAccountHolder
        );
    }

    private record CancellationCalculation(
            LocalDate checkIn,
            long daysBeforeCheckIn,
            String tierId,
            String paymentState,
            BigDecimal orderTotal,
            BigDecimal paidAmount,
            BigDecimal penaltyPercent,
            BigDecimal penaltyAmount,
            BigDecimal refundAmount,
            RefundStatus refundStatus,
            String payerBankName,
            String payerAccountLast4,
            String payerAccountHolder
    ) {}

    @Override
    @Transactional
    public BookingCancellationResponse recordNoShow(Integer bookingId, NoShowRequest request) {
        Booking booking = bookingRepository.lockById(bookingId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn đặt phòng."));
        Account staff = resolveManager(request.cancelledBy());
        // Lưu trạng thái cũ trước khi đổi sang CANCELLED, dùng để quyết định có trả lượt voucher hay không
        BookingStatus oldStatus = booking.getStatus();

        if (!CANCELLABLE_STATUSES.contains(oldStatus)
                || cancellationRepository.existsByBooking_Id(bookingId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Đơn này không còn ở trạng thái có thể hủy.");
        }
        LocalDate checkIn = cancellationRepository.findEarliestCheckIn(bookingId);
        if (checkIn == null || LocalDate.now().isBefore(checkIn)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Chưa đến ngày check-in nên chưa thể ghi nhận khách không đến.");
        }

        // Đơn chưa có giao dịch thì không tính phí phạt, đơn đã thanh toán bị phạt 100% số tiền đã trả.
        // Không dùng totalOfBooking vì cột đó là giá trị chưa thuế, còn số đã trả gồm thuế.
        BigDecimal paidAmount = cancellationRepository.sumPaidAmount(bookingId);
        boolean hasPayment = paidAmount.signum() > 0;
        BigDecimal penaltyAmount = hasPayment ? paidAmount : BigDecimal.ZERO;
        BigDecimal refundAmount = paidAmount.subtract(penaltyAmount).max(BigDecimal.ZERO);

        BookingCancellation cancellation = new BookingCancellation();
        cancellation.setBooking(booking);
        cancellation.setCancelledBy(staff);
        cancellation.setReason(NO_SHOW_REASON);
        cancellation.setNote(request.note() == null || request.note().isBlank() ? null : request.note().trim());
        cancellation.setPenaltyPercent(hasPayment ? FULL_PENALTY_PERCENT : BigDecimal.ZERO);
        cancellation.setPenaltyAmount(penaltyAmount);
        cancellation.setPaidAmount(paidAmount);
        cancellation.setRefundAmount(refundAmount);
        cancellation.setRefundStatus(refundAmount.signum() > 0
                ? RefundStatus.PENDING
                : RefundStatus.NOT_REQUIRED);

        booking.setStatus(BookingStatus.CANCELLED);
        // Tiền đã trả được hoàn qua BookingCancellations: hóa đơn chênh lệch sửa đơn còn mở không còn hiệu lực
        invoiceRepository.cancelOpenAdjustments(booking.getId());
        eventPublisher.publishEvent(BookingChangedEvent.of(booking, oldStatus, BookingStatus.CANCELLED,
                BookingChangedEvent.Type.CANCELLED, BookingChangedEvent.Actor.MANAGER));

        // QTB-01: đơn đã hủy không tính là đã dùng voucher nên trả lại một lượt.
        // Đặt sau mọi bước kiểm tra để chỉ trả lượt khi chắc chắn hủy được đơn
        Voucher voucher = booking.getVoucher();
        boolean wasUsing = BookingStatus.VOUCHER_USED.contains(oldStatus);
        if (voucher != null && wasUsing) {
            voucherRepository.releaseUsage(voucher.getId());
        }

        BookingCancellation saved = cancellationRepository.save(cancellation);
        activityLogManagerService.record(
                "Ghi nhận khách không đến",
                "Đơn #" + bookingId,
                saved.getNote() != null ? saved.getNote() : "Khách không đến (No-show)",
                "status=" + oldStatus,
                "status=CANCELLED, penaltyAmount=" + penaltyAmount
        );
        return BookingCancellationResponse.from(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<BookingCancellationResponse> getByBooking(Integer bookingId) {
        return cancellationRepository.findByBooking_Id(bookingId).map(BookingCancellationResponse::from);
    }

    @Override
    @Transactional(readOnly = true)
    public List<BookingCancellationResponse> getByAccount(Integer accountId) {
        return cancellationRepository.findByBooking_Account_Id(accountId).stream()
                .map(BookingCancellationResponse::from)
                .toList();
    }

    @Override
    @Transactional
    public BookingCancellationResponse markRefunded(Integer bookingId) {
        BookingCancellation cancellation = cancellationRepository.findByBooking_Id(bookingId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy thông tin hủy/hoàn tiền của đơn #" + bookingId));

        if (cancellation.getRefundAmount() == null || cancellation.getRefundAmount().signum() <= 0
                || cancellation.getRefundStatus() == RefundStatus.NOT_REQUIRED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Đơn này không có khoản cần hoàn tiền.");
        }
        if (cancellation.getRefundStatus() == RefundStatus.REFUNDED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Khoản hoàn tiền này đã được xác nhận trước đó.");
        }

        String beforeData = "refundStatus=" + cancellation.getRefundStatus();
        cancellation.setRefundStatus(RefundStatus.REFUNDED);
        cancellation.setRefundedAt(LocalDateTime.now());
        BookingCancellation saved = cancellationRepository.save(cancellation);

        activityLogManagerService.record(
                "Xác nhận đã hoàn tiền",
                "Đơn #" + bookingId,
                "Hoàn tiền " + saved.getRefundAmount() + "đ cho khách",
                beforeData,
                "refundStatus=REFUNDED"
        );
        return BookingCancellationResponse.from(saved);
    }
}
