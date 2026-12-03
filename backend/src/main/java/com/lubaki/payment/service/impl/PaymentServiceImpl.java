package com.lubaki.payment.service.impl;

import com.lubaki.payment.dto.PaymentDtos.CreateVnPayResponse;
import com.lubaki.payment.dto.PaymentDtos.PaymentResultResponse;
import com.lubaki.booking.entity.Booking;
import com.lubaki.payment.entity.Invoice;
import com.lubaki.payment.entity.PaymentTransaction;
import com.lubaki.booking.enums.BookingStatus;
import com.lubaki.payment.enums.InvoiceStatus;
import com.lubaki.payment.enums.InvoiceType;
import com.lubaki.payment.enums.PaymentMethod;
import com.lubaki.payment.enums.PaymentTransactionStatus;
import com.lubaki.booking.event.BookingChangedEvent;
import com.lubaki.payment.vnpay.VnPayGateway;
import com.lubaki.payment.vnpay.VnPayProperties;
import com.lubaki.payment.vnpay.VnPayResult;
import com.lubaki.payment.vnpay.VnPaySigner;
import com.lubaki.booking.repository.BookingRepository;
import com.lubaki.payment.repository.InvoiceRepository;
import com.lubaki.payment.repository.PaymentTransactionRepository;
import com.lubaki.voucher.repository.VoucherRepository;
import com.lubaki.payment.service.PaymentService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import com.lubaki.payment.dto.PaymentDtos;
import com.lubaki.booking.service.impl.CustomerBookingServiceImpl;

@Service
public class PaymentServiceImpl implements PaymentService {

    private static final Logger log = LoggerFactory.getLogger(PaymentServiceImpl.class);
    private static final String GATEWAY_VNPAY = "VNPAY";

    /** Kết quả xử lý một lần VNPay báo về, dùng để trả mã IPN và câu thông báo cho khách */
    enum Outcome { CONFIRMED, ALREADY_PROCESSED, FAILED, AMOUNT_MISMATCH, PAID_BUT_BOOKING_CLOSED, PAID_OUTDATED_AMOUNT }

    private final BookingRepository bookingRepository;
    private final InvoiceRepository invoiceRepository;
    private final VoucherRepository voucherRepository;
    private final PaymentTransactionRepository transactionRepository;
    private final VnPayGateway vnPayGateway;
    private final VnPayProperties vnPayProperties;
    private final ApplicationEventPublisher eventPublisher;

    public PaymentServiceImpl(BookingRepository bookingRepository, InvoiceRepository invoiceRepository,
                              VoucherRepository voucherRepository, PaymentTransactionRepository transactionRepository,
                              VnPayGateway vnPayGateway, VnPayProperties vnPayProperties,
                              ApplicationEventPublisher eventPublisher) {
        this.bookingRepository = bookingRepository;
        this.invoiceRepository = invoiceRepository;
        this.voucherRepository = voucherRepository;
        this.transactionRepository = transactionRepository;
        this.vnPayGateway = vnPayGateway;
        this.vnPayProperties = vnPayProperties;
        this.eventPublisher = eventPublisher;
    }

    // =========================== 1. TẠO GIAO DỊCH ===========================

    @Override
    @Transactional
    public CreateVnPayResponse createVnPayPayment(Integer bookingId, Integer accountId, String clientIp) {
        if (!vnPayProperties.isConfigured()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Chưa cấu hình VNPay (vnp_TmnCode, vnp_HashSecret). Vui lòng chọn chuyển khoản ngân hàng.");
        }

        // (1) Đơn phải tồn tại, đúng chủ (BM-06), còn chờ thanh toán và còn hạn giữ phòng
        Booking booking = bookingRepository.lockById(bookingId)
                .filter(b -> b.getAccount().getId().equals(accountId))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn đặt phòng."));
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Đơn không còn ở trạng thái chờ thanh toán.");
        }
        LocalDateTime holdExpiresAt = holdExpiresAt(booking);
        if (!LocalDateTime.now().isBefore(holdExpiresAt)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Đơn đã hết thời hạn giữ phòng 15 phút.");
        }

        // (2) Số tiền LẤY TỪ HÓA ĐƠN TRONG DATABASE, không nhận từ trình duyệt
        Invoice invoice = findBookingInvoice(bookingId);
        if (invoice.getStatus() != InvoiceStatus.UNPAID) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Hóa đơn đặt phòng không còn chờ thanh toán.");
        }
        long amountVnd = invoice.getAmount().setScale(0, RoundingMode.HALF_UP).longValueExact();

        // (3) Lưu giao dịch PENDING với mã duy nhất (một đơn có thể thử nhiều lần, mỗi lần một mã)
        PaymentTransaction tx = new PaymentTransaction();
        tx.setTxnRef("LBK" + bookingId + "T" + System.currentTimeMillis());
        tx.setGateway(GATEWAY_VNPAY);
        tx.setAmount(BigDecimal.valueOf(amountVnd));
        tx.setStatus(PaymentTransactionStatus.PENDING);
        tx.setBooking(booking);
        tx.setInvoice(invoice);
        tx.setCreatedAt(LocalDateTime.now());
        transactionRepository.save(tx);

        // (4) Ghép URL có chữ ký; VNPay tự khóa thanh toán khi tới hạn giữ phòng (vnp_ExpireDate)
        String url = vnPayGateway.createPaymentUrl(tx.getTxnRef(), amountVnd,
                "Thanh toan don dat phong " + bookingId, clientIp, tx.getCreatedAt(), holdExpiresAt);
        return new CreateVnPayResponse(tx.getTxnRef(), url);
    }

    // =========================== 2. VNPAY BÁO KẾT QUẢ ===========================

    @Override
    @Transactional
    public Map<String, String> handleVnPayIpn(Map<String, String> params) {
        // Mã trả về theo tài liệu VNPay: 97 sai chữ ký, 01 không thấy đơn, 04 sai số tiền, 02 đã xử lý, 00 thành công
        if (!VnPaySigner.verify(params, vnPayProperties.hashSecret())) {
            return ipnResponse("97", "Invalid signature");
        }
        VnPayResult result = VnPayResult.fromParams(params);
        PaymentTransaction tx = transactionRepository.lockByTxnRef(result.txnRef()).orElse(null);
        if (tx == null) {
            return ipnResponse("01", "Order not found");
        }
        return switch (applyResult(tx, result)) {
            case AMOUNT_MISMATCH -> ipnResponse("04", "Invalid amount");
            case ALREADY_PROCESSED -> ipnResponse("02", "Order already confirmed");
            default -> ipnResponse("00", "Confirm Success");
        };
    }

    @Override
    @Transactional
    public PaymentResultResponse handleVnPayReturn(Map<String, String> params, Integer accountId) {
        // Tham số trên Return URL đi qua trình duyệt nhưng vẫn mang chữ ký VNPay:
        // khách không sửa được (sửa là sai chữ ký) nên dùng được như IPN
        if (!VnPaySigner.verify(params, vnPayProperties.hashSecret())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Dữ liệu trả về từ VNPay không hợp lệ (sai chữ ký).");
        }
        VnPayResult result = VnPayResult.fromParams(params);
        PaymentTransaction tx = transactionRepository.lockByTxnRef(result.txnRef())
                .filter(t -> t.getBooking().getAccount().getId().equals(accountId))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy giao dịch."));

        // IPN có thể đã xử lý trước -> applyResult trả ALREADY_PROCESSED, không ghi lại
        Outcome outcome = applyResult(tx, result);
        return toResult(tx, outcome);
    }

    /**
     * TRÁI TIM CỦA LUỒNG: ghi nhận kết quả VNPay vào database. Mọi đường (IPN, Return, QueryDR) đều gọi hàm này.
     * Giao dịch đã được khóa dòng (lockByTxnRef) nên hai đường tới cùng lúc vẫn chỉ ghi nhận một lần.
     */
    private Outcome applyResult(PaymentTransaction tx, VnPayResult result) {
        // (a) Đã xử lý rồi (SUCCESS / FAILED) -> bỏ qua (idempotent)
        if (tx.getStatus() != PaymentTransactionStatus.PENDING) {
            return Outcome.ALREADY_PROCESSED;
        }
        // (b) Số tiền VNPay báo phải đúng số tiền mình yêu cầu
        if (result.amountVnd() != tx.getAmount().longValue()) {
            log.warn("VNPay {}: số tiền {} khác số tiền yêu cầu {}", tx.getTxnRef(), result.amountVnd(), tx.getAmount());
            return Outcome.AMOUNT_MISMATCH;
        }

        tx.setResponseCode(result.responseCode());
        tx.setBankCode(result.bankCode());
        tx.setGatewayTransactionNo(result.transactionNo());
        tx.setRawData(new TreeMap<>(result.raw()).toString());

        // (c) Khách hủy / thẻ lỗi -> giao dịch FAILED, đơn vẫn PENDING (còn hạn thì thanh toán lại được)
        if (!result.isSuccess()) {
            tx.setStatus(PaymentTransactionStatus.FAILED);
            return Outcome.FAILED;
        }

        // (d) Tiền đã về
        tx.setStatus(PaymentTransactionStatus.SUCCESS);
        tx.setPaidAt(LocalDateTime.now());

        Booking booking = bookingRepository.lockById(tx.getBooking().getId()).orElseThrow();
        if (booking.getStatus() != BookingStatus.PENDING) {
            // Đơn đã hết hạn / bị hủy trước khi tiền về -> không tự xác nhận, đánh dấu để nhân viên hoàn tiền
            tx.setNeedsRefund(true);
            log.warn("VNPay {}: tiền về nhưng đơn #{} đang {}, cần hoàn tiền", tx.getTxnRef(), booking.getId(), booking.getStatus());
            return Outcome.PAID_BUT_BOOKING_CLOSED;
        }

        // (e) Khách mở VNPay rồi quay lại sửa đơn (đơn chưa thanh toán được sửa nhiều lần): hóa đơn đã đổi sang số tiền mới.
        //     Giao dịch cũ trả theo giá cũ -> KHÔNG xác nhận đơn, đánh dấu hoàn tiền; khách thanh toán lại theo giá mới.
        Invoice invoice = tx.getInvoice();
        if (!sameAmount(tx.getAmount(), invoice.getAmount())) {
            tx.setNeedsRefund(true);
            log.warn("VNPay {}: khách trả {}đ nhưng hóa đơn đơn #{} hiện là {}đ (đơn đã được sửa), cần hoàn tiền",
                    tx.getTxnRef(), tx.getAmount(), booking.getId(), invoice.getAmount());
            return Outcome.PAID_OUTDATED_AMOUNT;
        }

        // (f) Đơn còn chờ, đúng số tiền -> hóa đơn PAID (phương thức VNPAY) và đơn CONFIRMED, nhân viên không cần xác nhận tay
        invoice.setStatus(InvoiceStatus.PAID);
        invoice.setPaymentMethod(PaymentMethod.VNPAY);
        booking.setStatus(BookingStatus.CONFIRMED);
        eventPublisher.publishEvent(BookingChangedEvent.of(booking, BookingStatus.PENDING, BookingStatus.CONFIRMED,
                BookingChangedEvent.Type.PAYMENT_CONFIRMED, BookingChangedEvent.Actor.SYSTEM));
        // Lưu ý: dòng log này in TRƯỚC khi commit; database từ chối lúc commit thì sẽ có log lỗi ngay sau
        log.info("VNPay {}: đánh dấu đơn #{} đã thanh toán {}đ -> CONFIRMED (lưu khi transaction commit)",
                tx.getTxnRef(), booking.getId(), tx.getAmount());
        return Outcome.CONFIRMED;
    }

    // =========================== 3. TỰ HẾT HẠN ĐƠN (QTC-01) ===========================

    @Override
    @Transactional(readOnly = true)
    public List<Integer> findOverdueBookingIds() {
        LocalDateTime cutoff = LocalDateTime.now().minusMinutes(CustomerBookingServiceImpl.HOLD_MINUTES);
        return bookingRepository.findHoldExpired(BookingStatus.PENDING, cutoff).stream()
                .map(Booking::getId)
                .toList();
    }

    @Override
    @Transactional
    public void expireIfStillUnpaid(Integer bookingId) {
        // (1) Khóa đơn rồi kiểm tra lại (có thể vừa được thanh toán / xác nhận trong lúc chờ)
        Booking booking = bookingRepository.lockById(bookingId).orElse(null);
        if (booking == null || booking.getStatus() != BookingStatus.PENDING
                || LocalDateTime.now().isBefore(holdExpiresAt(booking))) {
            return;
        }
        // (2) Trước khi hủy, hỏi VNPay các giao dịch còn treo: lỡ khách đã trả mà IPN chưa tới
        for (PaymentTransaction tx : transactionRepository.findByBooking_IdAndStatus(bookingId, PaymentTransactionStatus.PENDING)) {
            PaymentTransaction locked = transactionRepository.lockByTxnRef(tx.getTxnRef()).orElseThrow();
            vnPayGateway.queryTransaction(locked.getTxnRef(), locked.getCreatedAt())
                    .ifPresent(result -> applyResult(locked, result));
            if (locked.getStatus() == PaymentTransactionStatus.PENDING) {
                locked.setStatus(PaymentTransactionStatus.FAILED);
                locked.setResponseCode("EXPIRED");
            }
        }
        if (booking.getStatus() == BookingStatus.CONFIRMED) {
            return; // vừa xác nhận được qua QueryDR
        }

        // (3) Thật sự chưa trả: đơn EXPIRED, hóa đơn EXPIRED, trả lượt voucher (QTB-01) -> phòng được mở lại
        Invoice invoice = findBookingInvoice(bookingId);
        booking.setStatus(BookingStatus.EXPIRED);
        eventPublisher.publishEvent(BookingChangedEvent.of(booking, BookingStatus.PENDING, BookingStatus.EXPIRED,
                BookingChangedEvent.Type.EXPIRED, BookingChangedEvent.Actor.SYSTEM));
        invoice.setStatus(InvoiceStatus.EXPIRED);
        if (booking.getVoucher() != null) {
            voucherRepository.releaseUsage(booking.getVoucher().getId());
        }
        log.info("Đơn #{} quá {} phút chưa thanh toán, chuyển EXPIRED", bookingId, CustomerBookingServiceImpl.HOLD_MINUTES);
    }

    // =========================== HÀM PHỤ ===========================

    private static LocalDateTime holdExpiresAt(Booking booking) {
        return booking.holdStart().plusMinutes(CustomerBookingServiceImpl.HOLD_MINUTES);
    }

    private Invoice findBookingInvoice(Integer bookingId) {
        return invoiceRepository.findByBooking_IdInOrderByIdAsc(List.of(bookingId)).stream()
                .filter(inv -> inv.getInvoiceType() == InvoiceType.BOOKING)
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.CONFLICT, "Đơn chưa có hóa đơn đặt phòng."));
    }

    private static Map<String, String> ipnResponse(String code, String message) {
        return Map.of("RspCode", code, "Message", message);
    }

    // Đổi kết quả xử lý thành câu thông báo cho khách
    /** So hai số tiền theo đồng (VNPay chỉ nhận số nguyên) */
    private static boolean sameAmount(BigDecimal paid, BigDecimal invoiceAmount) {
        return paid.setScale(0, RoundingMode.HALF_UP).compareTo(invoiceAmount.setScale(0, RoundingMode.HALF_UP)) == 0;
    }

    private PaymentResultResponse toResult(PaymentTransaction tx, Outcome outcome) {
        Booking booking = tx.getBooking();
        String message = switch (tx.getStatus()) {
            case SUCCESS -> !Boolean.TRUE.equals(tx.getNeedsRefund())
                    ? "Thanh toán thành công. Đơn đặt phòng đã được xác nhận."
                    : !sameAmount(tx.getAmount(), tx.getInvoice().getAmount())
                    ? "Giao dịch này trả theo số tiền cũ, nhưng đơn đã được cập nhật sang số tiền mới nên chưa được xác nhận. "
                      + "Lubaki sẽ hoàn khoản vừa trả trong 5–10 ngày; vui lòng thanh toán lại đơn theo số tiền mới."
                    : "VNPay đã trừ tiền nhưng đơn đã hết hạn giữ phòng trước đó. Lubaki sẽ hoàn tiền trong 5–10 ngày.";
            case FAILED -> "Thanh toán chưa thành công hoặc đã bị hủy. Bạn có thể thử lại khi đơn còn hạn giữ phòng.";
            case PENDING -> outcome == Outcome.AMOUNT_MISMATCH
                    ? "Số tiền giao dịch không khớp với đơn, vui lòng liên hệ Lubaki."
                    : "Đang chờ VNPay xác nhận kết quả.";
        };
        return new PaymentResultResponse(booking.getId(), tx.getTxnRef(), tx.getStatus().name(),
                booking.getStatus().name(), tx.getAmount(), tx.getBankCode(), tx.getGatewayTransactionNo(),
                Boolean.TRUE.equals(tx.getNeedsRefund()), message);
    }
}
