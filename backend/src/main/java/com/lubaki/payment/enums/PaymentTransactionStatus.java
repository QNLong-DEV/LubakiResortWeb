package com.lubaki.payment.enums;

/** Trạng thái một lần thanh toán online (PaymentTransactions.status). */
public enum PaymentTransactionStatus {
    /** Đã tạo link, khách đang ở trang VNPay, chưa có kết quả */
    PENDING,
    /** VNPay xác nhận đã trừ tiền */
    SUCCESS,
    /** Khách hủy, thẻ lỗi, hoặc hết hạn giữ phòng mà chưa trả */
    FAILED
}
