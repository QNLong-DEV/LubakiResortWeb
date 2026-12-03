package com.lubaki.booking.service.impl;

import com.lubaki.voucher.repository.VoucherRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import com.lubaki.account.enums.AccountRole;
import com.lubaki.account.enums.AccountStatus;
import com.lubaki.booking.enums.BookingStatus;
import com.lubaki.payment.enums.InvoiceStatus;
import com.lubaki.payment.enums.InvoiceType;
import com.lubaki.payment.enums.PaymentMethod;
import com.lubaki.booking.enums.RefundStatus;
import com.lubaki.room.enums.RoomStatus;
import com.lubaki.booking.dto.BookingDTO;
import com.lubaki.account.repository.AccountRepository;
import com.lubaki.booking.repository.BookingCancellationRepository;
import com.lubaki.booking.repository.BookingDetailRepository;
import com.lubaki.booking.repository.BookingRepository;
import com.lubaki.booking.repository.BookingServiceRepository;
import com.lubaki.fee.repository.EvidenceImgRepository;
import com.lubaki.fee.repository.ExtraFeeRepository;
import com.lubaki.payment.repository.InvoiceRepository;
import com.lubaki.room.repository.RoomRepository;
import com.lubaki.booking.dto.CustomerOrderResponse;
import com.lubaki.booking.event.BookingChangedEvent;
import com.lubaki.common.security.CustomUserDetails;
import com.lubaki.notification.service.EmailService;
import com.lubaki.activitylog.service.ActivityLogManagerService;
import com.lubaki.booking.service.BookingService;
import com.lubaki.common.util.RoomPriceCalculator;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import com.lubaki.account.entity.Account;
import com.lubaki.room.entity.Room;
import com.lubaki.booking.entity.Booking;
import com.lubaki.booking.entity.BookingCancellation;
import com.lubaki.booking.entity.BookingDetail;
import com.lubaki.fee.entity.EvidenceImg;
import com.lubaki.fee.entity.ExtraFee;
import com.lubaki.fee.entity.TypeOfFee;
import com.lubaki.payment.entity.Invoice;
import com.lubaki.voucher.entity.Voucher;

@Service
@RequiredArgsConstructor

public class BookingManagerServiceImpl implements BookingService {

    private final BookingRepository bookingRepository;
    private final BookingDetailRepository bookingDetailRepository;
    private final BookingServiceRepository bookingServiceRepository;
    private final ExtraFeeRepository extraFeeRepository;
    private final EvidenceImgRepository evidenceImgRepository;
    private final RoomRepository roomRepository;
    private final InvoiceRepository invoiceRepository;
    private final BookingCancellationRepository bookingCancellationRepository;
    private final AccountRepository accountRepository;
    private final ActivityLogManagerService activityLogManagerService;
    private final VoucherRepository voucherRepository;
    private final EmailService emailService;
    private final ApplicationEventPublisher eventPublisher;
    @PersistenceContext
    private EntityManager entityManager;

    @Override
    public List<BookingDTO> getAll() {
        return bookingRepository.getAll();
    }

    @Override
    @Transactional
    public void updateStatus(Integer bookingId, BookingStatus status, String reason) {
        if (status == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Trạng thái đặt phòng không được để trống!");
        }
        // Khóa dòng booking đến hết transaction để tránh xung đột với BookingExpiryJob hoặc thao tác song song
        Booking booking = bookingRepository.lockById(bookingId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Không tìm thấy đơn đặt phòng #" + bookingId));

        // Đọc trước khi UPDATE: câu UPDATE native không cập nhật lại object booking đang giữ
        BookingStatus oldStatus = booking.getStatus();
        Voucher voucher = booking.getVoucher();

        // QTF-02: chỉ cho phép chuyển trạng thái theo đúng luồng nghiệp vụ
        if (!isValidTransition(oldStatus, status)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Không thể chuyển trạng thái từ " + oldStatus + " sang " + status + ".");
        }

        // QTF-02: từ chối đơn bắt buộc có lý do
        String trimmedReason = reason == null ? "" : reason.trim();
        if (status == BookingStatus.REJECTED && trimmedReason.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng nhập lý do từ chối đơn đặt phòng.");
        }
        // Chặn check-in trước ngày nhận phòng
        if (status == BookingStatus.CHECKED_IN && oldStatus != BookingStatus.CHECKED_IN) {
            LocalDate earliestCheckIn = bookingDetailRepository.findByBooking_IdInOrderByIdAsc(List.of(bookingId)).stream()
                    .map(BookingDetail::getCheckInDate)
                    .filter(java.util.Objects::nonNull)
                    .min(LocalDate::compareTo)
                    .orElse(null);
            if (earliestCheckIn != null && LocalDate.now().isBefore(earliestCheckIn)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Chưa đến ngày nhận phòng (" + earliestCheckIn + "), chưa thể check-in.");
            }
        }
        // QTE-05: còn hóa đơn chênh lệch chưa thu/hoàn tiền thì yêu cầu xử lý trước khi Check-out
        if (status == BookingStatus.CHECKED_OUT && invoiceRepository.existsByBooking_IdAndInvoiceTypeAndStatus(
                bookingId, InvoiceType.ADJUSTMENT, InvoiceStatus.UNPAID)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Đơn còn hóa đơn chênh lệch chưa thu/hoàn tiền. Vui lòng xác nhận trước khi trả phòng.");
        }

        bookingRepository.updateStatus(bookingId, status.name());

        // Xác nhận đơn = đã nhận tiền đặt phòng. Nhận/trả phòng cũng đảm bảo hóa đơn đã PAID
        if (status == BookingStatus.CONFIRMED || status == BookingStatus.CHECKED_IN
                || status == BookingStatus.CHECKED_OUT) {
            bookingRepository.markBookingInvoicePaid(bookingId);
        }
        if (status == BookingStatus.CHECKED_OUT) {
            billUninvoicedExtraFees(bookingId);
        }
        // QTF-02: ghi nhận thông tin từ chối đơn (nếu đã thu tiền thì tạo yêu cầu hoàn 100%, chưa thu tiền thì NOT_REQUIRED)
        BookingCancellation cancellation = status == BookingStatus.REJECTED
                ? recordRejection(booking, trimmedReason)
                : null;
        if (status == BookingStatus.REJECTED) {
            // Hoàn 100% qua BookingCancellations: hóa đơn chênh lệch sửa đơn còn mở không còn hiệu lực
            invoiceRepository.cancelOpenAdjustments(bookingId);
        }
        BigDecimal refundAmount = cancellation != null ? cancellation.getRefundAmount() : BigDecimal.ZERO;

        // QTB-01: đơn bị hủy / từ chối / hết hạn không tính là đã dùng voucher nên trả lại một lượt.
        // Chỉ trả khi đơn đang giữ lượt (oldStatus thuộc VOUCHER_USED), nên đổi trạng thái nhiều lần cũng không trả hai lần
        boolean wasUsing = BookingStatus.VOUCHER_USED.contains(oldStatus);
        boolean nowReleased = !BookingStatus.VOUCHER_USED.contains(status);
        if (voucher != null && wasUsing && nowReleased) {
            voucherRepository.releaseUsage(voucher.getId());
        }

        if (status == BookingStatus.CONFIRMED && oldStatus != BookingStatus.CONFIRMED) {
            emailService.sendBookingConfirmedEmail(booking);
        } else if (status == BookingStatus.REJECTED && oldStatus != BookingStatus.REJECTED) {
            boolean sent = emailService.sendBookingRejectedEmail(booking, trimmedReason, refundAmount);
            if (sent && cancellation != null) {
                cancellation.setEmailSentAt(LocalDateTime.now());
                bookingCancellationRepository.save(cancellation);
            }
        }

        String desc = trimmedReason.isEmpty()
                ? "Chuyển trạng thái sang " + status
                : "Chuyển trạng thái sang " + status + " · Lý do: " + trimmedReason;
        if (refundAmount.signum() > 0) {
            desc += " · Ghi nhận hoàn 100%: " + refundAmount + "đ";
        }
        activityLogManagerService.record(actionNameOf(status), "Đơn #" + bookingId,
                desc, "status=" + oldStatus, "status=" + status);
        // Thông báo cho khách (Navbar, email) sau khi commit, xem BookingEventListener
        eventPublisher.publishEvent(BookingChangedEvent.of(booking, oldStatus, status,
                BookingChangedEvent.Type.STATUS_CHANGED, BookingChangedEvent.Actor.MANAGER));
    }

    /**
     * Khi quản lý từ chối đơn: lưu lý do từ chối vào BookingCancellations.
     * Nếu đơn đã thu tiền thì ghi nhận hoàn lại 100% (RefundStatus.PENDING); chưa thu tiền thì NOT_REQUIRED.
     */
    private BookingCancellation recordRejection(Booking booking, String reason) {
        if (bookingCancellationRepository.existsByBooking_Id(booking.getId())) {
            return null;
        }
        BigDecimal paidAmount = invoiceRepository.findByBooking_IdInOrderByIdAsc(List.of(booking.getId())).stream()
                .filter(inv -> inv.getStatus() == InvoiceStatus.PAID)
                .map(Invoice::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BookingCancellation cancellation = new BookingCancellation();
        cancellation.setBooking(booking);
        cancellation.setCancelledBy(resolveManagerAccount(booking));
        String fullReason = "Quản lý từ chối: " + reason;
        cancellation.setReason(fullReason.length() > 255 ? fullReason.substring(0, 255) : fullReason);
        cancellation.setNote(null);
        cancellation.setPenaltyPercent(BigDecimal.ZERO);
        cancellation.setPenaltyAmount(BigDecimal.ZERO);
        cancellation.setPaidAmount(paidAmount);
        if (paidAmount.signum() > 0) {
            cancellation.setRefundAmount(paidAmount);
            cancellation.setRefundStatus(RefundStatus.PENDING);
        } else {
            cancellation.setRefundAmount(BigDecimal.ZERO);
            cancellation.setRefundStatus(RefundStatus.NOT_REQUIRED);
        }
        return bookingCancellationRepository.save(cancellation);
    }

    private Account resolveManagerAccount(Booking booking) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof CustomUserDetails user) {
            return accountRepository.findById(user.getAccountId()).orElse(user.getAccount());
        }
        return accountRepository.findFirstByRoleAndStatusOrderByIdAsc(AccountRole.MANAGER, AccountStatus.ACTIVE)
                .orElse(booking.getAccount());
    }

    // QTF-02: quy tắc chuyển trạng thái hợp lệ (quản lý dùng REJECTED kèm lý do, không dùng CANCELLED)
    private static boolean isValidTransition(BookingStatus from, BookingStatus to) {
        if (from == to) return true;
        return switch (from) {
            case PENDING -> to == BookingStatus.CONFIRMED || to == BookingStatus.REJECTED;
            case CONFIRMED -> to == BookingStatus.CHECKED_IN || to == BookingStatus.REJECTED;
            case CHECKED_IN -> to == BookingStatus.CHECKED_OUT;
            case CHECKED_OUT, CANCELLED, REJECTED, EXPIRED -> false;
        };
    }

    @Override
    public List<CustomerOrderResponse.InvoiceLine> getInvoices(Integer bookingId) {
        return invoiceRepository.findByBooking_IdInOrderByIdAsc(List.of(bookingId)).stream()
                .map(CustomerBookingQueryServiceImpl::toInvoiceLine)
                .toList();
    }

    @Override
    public List<Map<String, Object>> getBookingServices(Integer bookingId) {
        return bookingServiceRepository.findByBooking_IdInOrderByIdAsc(List.of(bookingId)).stream()
                .map(bs -> {
                    BigDecimal unitPrice = bs.getUnitPrice() != null ? bs.getUnitPrice() : BigDecimal.ZERO;
                    int qty = bs.getQuantity() != null ? bs.getQuantity() : 1;
                    Map<String, Object> item = new java.util.LinkedHashMap<>();
                    item.put("id", bs.getId());
                    item.put("serviceName", bs.getService() != null ? bs.getService().getServiceName() : "Dịch vụ");
                    item.put("quantity", qty);
                    item.put("unitPrice", unitPrice);
                    item.put("lineTotal", unitPrice.multiply(BigDecimal.valueOf(qty)));
                    return item;
                })
                .toList();
    }

    @Override
    @Transactional
    public void settleAdjustmentInvoice(Integer bookingId, Integer invoiceId) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Không tìm thấy hóa đơn #" + invoiceId));

        if (invoice.getBooking() == null || !invoice.getBooking().getId().equals(bookingId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Hóa đơn không thuộc đơn đặt phòng #" + bookingId);
        }
        if (invoice.getInvoiceType() != InvoiceType.ADJUSTMENT) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chỉ hỗ trợ xác nhận cho hóa đơn chênh lệch (ADJUSTMENT).");
        }
        if (invoice.getStatus() == InvoiceStatus.PAID) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Hóa đơn chênh lệch này đã được xử lý trước đó.");
        }
        if (invoice.getStatus() != InvoiceStatus.UNPAID) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Hóa đơn chênh lệch này đã bị hủy theo đơn (đơn đã hủy / bị từ chối), không thu hoặc hoàn nữa.");
        }

        invoice.setStatus(InvoiceStatus.PAID);
        if (invoice.getPaymentMethod() == null) {
            invoice.setPaymentMethod(PaymentMethod.CASH);
        }
        invoiceRepository.save(invoice);

        boolean isRefund = invoice.getAmount() != null && invoice.getAmount().signum() < 0;
        String action = isRefund ? "Xác nhận đã hoàn tiền chênh lệch" : "Xác nhận đã thu thêm chênh lệch";
        activityLogManagerService.record(action, "Đơn #" + bookingId,
                "Hóa đơn #" + invoiceId, "status=UNPAID",
                "status=PAID, amount=" + invoice.getAmount());
    }

    @Override
    public List<Map<String, Object>> getTypeOfFees() {
        return bookingRepository.getTypeOfFees();
    }

    @Override
    public List<Map<String, Object>> getExtraFeesByBookingId(Integer bookingId) {
        return bookingRepository.getExtraFeesByBookingId(bookingId);
    }

    @Override
    @Transactional
    public void addExtraFee(Integer bookingId, Integer typeOfFeeId, BigDecimal amount, String note, String evidenceImgUrl) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn đặt phòng #" + bookingId));

        BookingStatus currentStatus = booking.getStatus();
        // QTI-01: chỉ cho thêm phụ phí khi đang lưu trú (CHECKED_IN) hoặc CHECKED_OUT trước khi hoàn tất thanh toán phụ thu cuối cùng
        if (currentStatus != BookingStatus.CHECKED_IN && currentStatus != BookingStatus.CHECKED_OUT) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Chỉ được thêm chi phí phát sinh khi đơn đang lưu trú (CHECKED_IN) hoặc đã trả phòng (CHECKED_OUT).");
        }
        if (currentStatus == BookingStatus.CHECKED_OUT && invoiceRepository.existsByBooking_IdAndInvoiceTypeAndStatus(
                bookingId, InvoiceType.EXTRA_FEE, InvoiceStatus.PAID)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Đơn đã hoàn tất thanh toán phụ thu khi trả phòng, không thể thêm chi phí phát sinh mới.");
        }
        if (amount == null || amount.signum() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Số tiền phụ thu phải lớn hơn 0.");
        }

        TypeOfFee typeOfFee = entityManager.find(TypeOfFee.class, typeOfFeeId);
        if (typeOfFee == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Loại chi phí phát sinh không hợp lệ.");
        }

        String trimmedImg = evidenceImgUrl == null ? "" : evidenceImgUrl.trim();
        if (!trimmedImg.isEmpty() && !trimmedImg.startsWith("/uploads/evidence/")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Đường dẫn ảnh minh chứng không hợp lệ.");
        }
        // QTI-02: phí bồi thường tổn thất bắt buộc có ảnh minh chứng
        if ("DAMAGE_COMPENSATION_FEE".equals(typeOfFee.getTypeName()) && trimmedImg.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Phí bồi thường tổn thất bắt buộc phải có ảnh minh chứng.");
        }

        ExtraFee fee = new ExtraFee();
        fee.setBooking(booking);
        fee.setTypeOfFee(typeOfFee);
        fee.setAmountOfFee(amount);
        fee.setNote(note == null || note.isBlank() ? null : note.trim());
        ExtraFee savedFee = extraFeeRepository.save(fee);

        if (!trimmedImg.isEmpty()) {
            EvidenceImg img = new EvidenceImg();
            img.setExtraFee(savedFee);
            img.setImgUrl(trimmedImg);
            evidenceImgRepository.save(img);
        }

        // totalOfBooking lưu giá trị chưa thuế; phụ thu không tính thuế nên cộng thẳng
        bookingRepository.increaseTotalBooking(bookingId, amount);
        // Nếu đang CHECKED_OUT, giữ phụ phí ở trạng thái chưa lập hóa đơn để quản lý có thể thêm nhiều khoản
        // rồi bấm "Xác nhận đã thu phụ phí" (settleExtraFees) một lần khi hoàn tất

        String afterData = String.format("feeId=%d, type=%s, amount=%s", savedFee.getId(), typeOfFee.getTypeName(), amount);
        activityLogManagerService.record("Thêm chi phí phát sinh", "Đơn #" + bookingId,
                fee.getNote() != null ? fee.getNote() : typeOfFee.getTypeName(), null, afterData);
    }

    @Override
    @Transactional
    public void settleExtraFees(Integer bookingId) {
        Booking booking = bookingRepository.lockById(bookingId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn đặt phòng #" + bookingId));

        if (booking.getStatus() != BookingStatus.CHECKED_OUT) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Chỉ xác nhận thu phụ phí cuối cùng khi đơn đã trả phòng (CHECKED_OUT).");
        }
        BigDecimal pending = bookingRepository.sumUninvoicedExtraFees(bookingId);
        if (pending == null || pending.signum() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Đơn này không có phụ phí nào chưa lập hóa đơn.");
        }

        billUninvoicedExtraFees(bookingId);
        activityLogManagerService.record("Xác nhận đã thu phụ phí", "Đơn #" + bookingId,
                "Lập hóa đơn phụ thu khi trả phòng", "uninvoiced=" + pending, "status=PAID, amount=" + pending);
    }

    /**
     * Gom toàn bộ phụ thu chưa lập hóa đơn của đơn vào một hóa đơn EXTRA_FEE (thuế 0%)
     * và gắn ExtraFees.invoiceID để biết khoản phí thuộc hóa đơn nào.
     */
    private void billUninvoicedExtraFees(Integer bookingId) {
        BigDecimal pending = bookingRepository.sumUninvoicedExtraFees(bookingId);
        if (pending == null || pending.signum() <= 0) {
            return;
        }
        bookingRepository.insertExtraFeeInvoice(pending, bookingId);
        Integer invoiceId = bookingRepository.getLastInsertId();
        bookingRepository.attachUninvoicedExtraFees(bookingId, invoiceId);
    }

    @Override
    @Transactional
    public Integer createBooking(
        String nameOfCustomer,
        String phone,
        String email,
        Integer roomId,
        LocalDate checkInDate,
        LocalDate checkOutDate,
        Integer amountOfPeople,
        Integer accountID
    ) {
        if (accountID == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng chọn tài khoản khách hàng (accountId) cho đơn đặt phòng.");
        }
        Account customerAccount = accountRepository.findById(accountID)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản khách hàng #" + accountID));
        if (customerAccount.getRole() != AccountRole.CUSTOMER) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chỉ được tạo đơn đặt phòng cho tài khoản khách hàng.");
        }
        if (customerAccount.getStatus() != AccountStatus.ACTIVE) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Tài khoản khách hàng đang bị khóa hoặc ngưng hoạt động.");
        }
        if (checkInDate == null || checkOutDate == null || !checkOutDate.isAfter(checkInDate)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ngày trả phòng phải sau ngày nhận phòng.");
        }
        if (checkInDate.isBefore(LocalDate.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ngày nhận phòng không được ở trong quá khứ.");
        }

        // Khóa dòng phòng đến hết transaction để tránh hai đơn đặt trùng cùng lúc
        Room room = roomRepository.lockRoomsForBooking(List.of(roomId)).stream()
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy phòng #" + roomId));

        if (room.getStatus() != RoomStatus.ACTIVE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Phòng hiện đang bảo trì hoặc tạm ngưng, không thể nhận đặt.");
        }
        if (amountOfPeople != null && room.getRoomType() != null
                && room.getRoomType().getMaxCapacity() != null
                && amountOfPeople > room.getRoomType().getMaxCapacity()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Số lượng khách vượt quá sức chứa tối đa của phòng (" + room.getRoomType().getMaxCapacity() + " khách).");
        }
        if (bookingDetailRepository.existsOverlap(roomId, checkInDate, checkOutDate)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Phòng này đã có khách đặt trong khoảng thời gian đã chọn.");
        }

        // tính số đêm
        long nights = ChronoUnit.DAYS.between(checkInDate, checkOutDate);
        int numberOfNight = (int) nights;

        // QTA-05: tính tổng tiền phòng theo từng đêm (ngày thường 100%, T6-CN 120%, lễ/Tết 150%)
        BigDecimal basePrice = room.getBasePrice() != null
                ? room.getBasePrice()
                : new BigDecimal("1000000");

        // Bookings lưu giá trị chưa thuế, hóa đơn đặt phòng lưu số tiền đã gồm thuế
        BigDecimal roomCost = RoomPriceCalculator.calculateRoomTotal(basePrice, checkInDate, checkOutDate);
        BigDecimal pricePerNight = RoomPriceCalculator.averagePricePerNight(roomCost, numberOfNight);

        BigDecimal invoiceAmount = roomCost
                .multiply(BigDecimal.valueOf(100).add(BookingQuoteServiceImpl.TAX_PERCENT))
                .divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);

        // Đơn mới luôn chờ thanh toán; manager xác nhận sau bằng PUT /{id}/status
        BookingStatus bookingStatus = BookingStatus.PENDING;

        bookingRepository.insertBooking(
                1,
                amountOfPeople != null && amountOfPeople > 0 ? amountOfPeople : 2,
                roomCost,
                bookingStatus.name(),
                nameOfCustomer,
                phone,
                email,
                accountID
        );

        Integer bookingId = bookingRepository.getLastInsertId();

        bookingRepository.insertBookingDetail(
                pricePerNight,
                numberOfNight,
                checkInDate,
                checkOutDate,
                roomId,
                bookingId
        );

        bookingRepository.insertInvoice(BookingQuoteServiceImpl.TAX_PERCENT, invoiceAmount, bookingId);

        // Thêm mới: không có dữ liệu trước, dữ liệu sau là thông tin đơn vừa tạo
        String afterData = String.format(
                "status=%s, accountId=%d, roomId=%d, checkIn=%s, checkOut=%s, amountOfPeople=%s, totalOfBooking=%s, invoiceAmount=%s",
                bookingStatus, accountID, roomId, checkInDate, checkOutDate, amountOfPeople, roomCost, invoiceAmount);
        activityLogManagerService.record(actionNameOf(bookingStatus), "Đơn #" + bookingId,
                "Tạo đơn đặt phòng tại quầy", null, afterData);
        return bookingId;
    }

    @Override
    public List<Map<String, Object>> getRooms() {
        return roomRepository.getAllRoomsNative();
    }

    @Override
    public List<BookingDTO> getBookingsByCreatedAtDESC() {
        return bookingRepository.getBookingsByCreatedAtDESC();
    }

    private static String actionNameOf(BookingStatus status) {
        return switch (status) {
            case PENDING -> "Tạo đơn đặt phòng chờ xác nhận";
            case CONFIRMED -> "Xác nhận đặt phòng";
            case CHECKED_IN -> "Khách nhận phòng (Check-in)";
            case CHECKED_OUT -> "Khách trả phòng (Check-out)";
            case CANCELLED -> "Hủy đơn đặt phòng";
            case REJECTED -> "Từ chối đặt phòng";
            case EXPIRED -> "Đơn đặt phòng hết hạn";
        };
    }
}
