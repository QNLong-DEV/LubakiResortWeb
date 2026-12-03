package com.lubaki;

import com.lubaki.payment.dto.PaymentDtos.PaymentResultResponse;
import com.lubaki.account.entity.Account;
import com.lubaki.booking.entity.Booking;
import com.lubaki.payment.entity.Invoice;
import com.lubaki.payment.entity.PaymentTransaction;
import com.lubaki.booking.event.BookingChangedEvent;
import com.lubaki.booking.enums.BookingStatus;
import com.lubaki.payment.enums.InvoiceStatus;
import com.lubaki.payment.enums.InvoiceType;
import com.lubaki.payment.enums.PaymentMethod;
import com.lubaki.payment.enums.PaymentTransactionStatus;
import com.lubaki.payment.vnpay.VnPayGateway;
import com.lubaki.payment.vnpay.VnPayProperties;
import com.lubaki.payment.vnpay.VnPaySigner;
import com.lubaki.booking.repository.BookingRepository;
import com.lubaki.payment.repository.InvoiceRepository;
import com.lubaki.payment.repository.PaymentTransactionRepository;
import com.lubaki.voucher.repository.VoucherRepository;
import com.lubaki.payment.service.impl.PaymentServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.context.ApplicationEventPublisher;

import java.math.BigDecimal;
import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/** Kiểm tra chữ ký VNPay và cách ghi nhận kết quả thanh toán (không gọi VNPay thật, không cần database). */
class VnPayPaymentTest {

    private static final String SECRET = "TEST_HASH_SECRET";

    // ------------------------------------------------------------------ chữ ký

    @Test
    void hmacSha512MatchesRfc4231Vector() {
        // Bộ dữ liệu chuẩn RFC 4231 (test case 2): chứng minh hàm băm đúng chuẩn
        assertEquals("164b7a7bfcf819e2e395fbe73b56e0a387bd64222e831fd610270cd7ea2505549758bf75c05a994a6d034f65f8f0e6fdcaeab1a34d4a6b4b636e070a38bce737",
                VnPaySigner.hmacSha512("Jefe", "what do ya want for nothing?"));
    }

    @Test
    void hashDataIsSortedEncodedAndIgnoresNonVnpParams() {
        Map<String, String> params = new HashMap<>();
        params.put("vnp_TxnRef", "LBK1T1");
        params.put("vnp_Amount", "100000");
        params.put("vnp_OrderInfo", "Thanh toan don 1");
        params.put("accountId", "5");        // tham số riêng của mình, không được ký
        params.put("vnp_BankCode", "");      // rỗng thì bỏ
        assertEquals("vnp_Amount=100000&vnp_OrderInfo=Thanh+toan+don+1&vnp_TxnRef=LBK1T1",
                VnPaySigner.buildHashData(params));
    }

    @Test
    void verifyAcceptsGenuineDataAndRejectsTamperedAmount() {
        Map<String, String> params = vnpCallback("LBK1T1", 1_500_000, "00");
        assertTrue(VnPaySigner.verify(params, SECRET));

        params.put("vnp_Amount", "100");     // sửa số tiền mà không có khóa
        assertFalse(VnPaySigner.verify(params, SECRET));
    }

    @Test
    void paymentUrlCarriesAmountTimes100AndAValidSignature() {
        VnPayGateway gateway = new VnPayGateway(props());
        String url = gateway.createPaymentUrl("LBK7T1", 2_160_000, "Thanh toan don dat phong 7", "127.0.0.1",
                LocalDateTime.of(2026, 12, 1, 10, 0), LocalDateTime.of(2026, 12, 1, 10, 15));

        Map<String, String> query = new HashMap<>();
        for (String pair : URI.create(url).getRawQuery().split("&")) {
            String[] kv = pair.split("=", 2);
            query.put(URLDecoder.decode(kv[0], StandardCharsets.UTF_8), URLDecoder.decode(kv[1], StandardCharsets.UTF_8));
        }
        assertEquals("216000000", query.get("vnp_Amount"));
        assertEquals("20261201101500", query.get("vnp_ExpireDate"));
        assertTrue(VnPaySigner.verify(query, SECRET), "VNPay kiểm lại được chữ ký trên URL");
    }

    // ------------------------------------------------------------------ ghi nhận kết quả

    private BookingRepository bookingRepository;
    private PaymentTransactionRepository transactionRepository;
    private ApplicationEventPublisher events;
    private PaymentServiceImpl service;
    private Booking booking;
    private Invoice invoice;
    private PaymentTransaction tx;

    @BeforeEach
    void setUp() {
        bookingRepository = mock(BookingRepository.class);
        transactionRepository = mock(PaymentTransactionRepository.class);
        events = mock(ApplicationEventPublisher.class);
        service = new PaymentServiceImpl(bookingRepository, mock(InvoiceRepository.class), mock(VoucherRepository.class),
                transactionRepository, mock(VnPayGateway.class), props(), events);

        Account account = new Account();
        account.setId(5);
        booking = new Booking();
        booking.setId(7);
        booking.setAccount(account);
        booking.setStatus(BookingStatus.PENDING);
        booking.setCreatedAt(LocalDateTime.now());
        invoice = new Invoice();
        invoice.setInvoiceType(InvoiceType.BOOKING);
        invoice.setStatus(InvoiceStatus.UNPAID);
        invoice.setAmount(new BigDecimal("2160000"));

        tx = new PaymentTransaction();
        tx.setTxnRef("LBK7T1");
        tx.setAmount(new BigDecimal("2160000"));
        tx.setStatus(PaymentTransactionStatus.PENDING);
        tx.setBooking(booking);
        tx.setInvoice(invoice);
        when(transactionRepository.lockByTxnRef("LBK7T1")).thenReturn(Optional.of(tx));
        when(bookingRepository.lockById(7)).thenReturn(Optional.of(booking));
    }

    @Test
    void successfulIpnConfirmsBookingAndMarksInvoicePaid() {
        Map<String, String> res = service.handleVnPayIpn(vnpCallback("LBK7T1", 2_160_000, "00"));

        assertEquals("00", res.get("RspCode"));
        assertEquals(PaymentTransactionStatus.SUCCESS, tx.getStatus());
        assertEquals(BookingStatus.CONFIRMED, booking.getStatus());
        assertEquals(InvoiceStatus.PAID, invoice.getStatus());
        assertEquals(PaymentMethod.VNPAY, invoice.getPaymentMethod());
        // Phát đúng một sự kiện để gửi thông báo / email sau khi commit
        verify(events).publishEvent(argThat((Object e) -> e instanceof BookingChangedEvent ev
                && ev.bookingId() == 7 && ev.type() == BookingChangedEvent.Type.PAYMENT_CONFIRMED
                && ev.fromStatus() == BookingStatus.PENDING && ev.toStatus() == BookingStatus.CONFIRMED
                && ev.actor() == BookingChangedEvent.Actor.SYSTEM));
    }

    @Test
    void secondCallbackIsIgnored() {
        service.handleVnPayIpn(vnpCallback("LBK7T1", 2_160_000, "00"));
        Map<String, String> again = service.handleVnPayIpn(vnpCallback("LBK7T1", 2_160_000, "00"));
        assertEquals("02", again.get("RspCode"), "VNPay gọi lại lần 2: báo đã xử lý, không ghi nhận lại");
        verify(events, times(1)).publishEvent(any(Object.class)); // gọi lại không sinh thêm thông báo / email
    }

    @Test
    void wrongAmountOrSignatureIsRejected() {
        assertEquals("04", service.handleVnPayIpn(vnpCallback("LBK7T1", 1_000, "00")).get("RspCode"));
        Map<String, String> forged = vnpCallback("LBK7T1", 2_160_000, "00");
        forged.put("vnp_ResponseCode", "00");
        forged.put("vnp_SecureHash", "abc");
        assertEquals("97", service.handleVnPayIpn(forged).get("RspCode"));
        assertEquals(BookingStatus.PENDING, booking.getStatus());
    }

    @Test
    void cancelledPaymentKeepsBookingPending() {
        service.handleVnPayIpn(vnpCallback("LBK7T1", 2_160_000, "24")); // 24 = khách hủy giao dịch
        assertEquals(PaymentTransactionStatus.FAILED, tx.getStatus());
        assertEquals(BookingStatus.PENDING, booking.getStatus());
        verify(events, never()).publishEvent(any(Object.class));
    }

    @Test
    void moneyArrivingAfterExpiryIsFlaggedForRefund() {
        booking.setStatus(BookingStatus.EXPIRED);
        service.handleVnPayIpn(vnpCallback("LBK7T1", 2_160_000, "00"));
        assertEquals(PaymentTransactionStatus.SUCCESS, tx.getStatus());
        assertTrue(tx.getNeedsRefund());
        assertEquals(BookingStatus.EXPIRED, booking.getStatus());
    }

    @Test
    void paymentAtOldAmountAfterBookingWasEditedIsNotConfirmed() {
        // Khách mở VNPay (giao dịch 2.160.000đ) rồi quay lại sửa đơn chưa thanh toán: hóa đơn thành 2.500.000đ
        invoice.setAmount(new BigDecimal("2500000"));

        Map<String, String> res = service.handleVnPayIpn(vnpCallback("LBK7T1", 2_160_000, "00"));

        assertEquals("00", res.get("RspCode"), "Đã ghi nhận kết quả, VNPay không cần gọi lại");
        assertEquals(PaymentTransactionStatus.SUCCESS, tx.getStatus());
        assertTrue(tx.getNeedsRefund(), "Khoản trả theo giá cũ phải được đánh dấu hoàn tiền");
        assertEquals(BookingStatus.PENDING, booking.getStatus(), "Đơn vẫn chờ thanh toán theo giá mới");
        assertEquals(InvoiceStatus.UNPAID, invoice.getStatus());
        verify(events, never()).publishEvent(any(Object.class));

        PaymentResultResponse result = service.handleVnPayReturn(vnpCallback("LBK7T1", 2_160_000, "00"), 5);
        assertTrue(result.message().contains("số tiền mới"), result.message());
    }

    @Test
    void expiryJobExpiresUnpaidBookingAfter15Minutes() {
        booking.setCreatedAt(LocalDateTime.now().minusMinutes(16));
        InvoiceRepository invoices = mock(InvoiceRepository.class);
        when(invoices.findByBooking_IdInOrderByIdAsc(any())).thenReturn(List.of(invoice));
        when(transactionRepository.findByBooking_IdAndStatus(7, PaymentTransactionStatus.PENDING)).thenReturn(List.of());
        PaymentServiceImpl svc = new PaymentServiceImpl(bookingRepository, invoices, mock(VoucherRepository.class),
                transactionRepository, mock(VnPayGateway.class), props(), events);

        svc.expireIfStillUnpaid(7);

        assertEquals(BookingStatus.EXPIRED, booking.getStatus());
        assertEquals(InvoiceStatus.EXPIRED, invoice.getStatus());
        verify(events).publishEvent(argThat((Object e) -> e instanceof BookingChangedEvent ev
                && ev.type() == BookingChangedEvent.Type.EXPIRED && ev.actor() == BookingChangedEvent.Actor.SYSTEM));
    }

    // ------------------------------------------------------------------ dữ liệu mẫu

    private static VnPayProperties props() {
        return new VnPayProperties("TESTCODE", SECRET, "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html",
                "https://sandbox.vnpayment.vn/merchant_webapi/api/transaction", "http://localhost:5173/payment/vnpay-return");
    }

    /** Tham số giống VNPay gửi về, đã ký bằng SECRET */
    private static Map<String, String> vnpCallback(String txnRef, long amountVnd, String code) {
        Map<String, String> p = new HashMap<>();
        p.put("vnp_TmnCode", "TESTCODE");
        p.put("vnp_TxnRef", txnRef);
        p.put("vnp_Amount", String.valueOf(amountVnd * 100));
        p.put("vnp_ResponseCode", code);
        p.put("vnp_TransactionStatus", code);
        p.put("vnp_TransactionNo", "14000001");
        p.put("vnp_BankCode", "NCB");
        p.put("vnp_PayDate", "20261201100500");
        p.put("vnp_SecureHash", VnPaySigner.sign(p, SECRET));
        return p;
    }
}
