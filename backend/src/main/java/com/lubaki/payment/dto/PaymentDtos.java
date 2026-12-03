package com.lubaki.payment.dto;

import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

/** Dữ liệu gửi / nhận của các API thanh toán (gom chung một file cho dễ tìm). */
public final class PaymentDtos {

    private PaymentDtos() {
    }

    /** POST /api/payments/vnpay/create */
    public record CreateVnPayRequest(
            @NotNull(message = "Thiếu mã đơn đặt phòng") Integer bookingId,
            @NotNull(message = "Thiếu mã tài khoản") Integer accountId) {
    }

    /** Kết quả tạo giao dịch: frontend chuyển trình duyệt sang paymentUrl */
    public record CreateVnPayResponse(String txnRef, String paymentUrl) {
    }

    /**
     * Kết quả thanh toán hiển thị cho khách (trang /payment/vnpay-return).
     * status: SUCCESS / FAILED / PENDING (của lần thanh toán); bookingStatus: trạng thái đơn sau khi xử lý.
     * needsRefund = true: tiền đã trừ nhưng đơn đã hết hạn / hủy trước đó -> sẽ được hoàn.
     */
    public record PaymentResultResponse(Integer bookingId,
                                        String txnRef,
                                        String status,
                                        String bookingStatus,
                                        BigDecimal amount,
                                        String bankCode,
                                        String transactionNo,
                                        boolean needsRefund,
                                        String message) {
    }
}
