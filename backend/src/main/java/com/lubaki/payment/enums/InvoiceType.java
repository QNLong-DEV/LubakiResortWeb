package com.lubaki.payment.enums;

/**
 * Loại hóa đơn (Invoices.invoiceType).
 * BOOKING: tiền phòng + dịch vụ - giảm giá, có thuế, lập khi đặt phòng.
 * EXTRA_FEE: phụ thu phát sinh, không tính thuế, lập khi khách trả phòng.
 * ADJUSTMENT: phần chênh lệch khi khách cập nhật đơn đã thanh toán (UC13, QTE-05), có thuế như BOOKING.
 *             amount có dấu: dương = khách trả thêm, âm = hoàn lại cho khách. Lễ tân xử lý khi khách check-in.
 *             Nhờ có dấu, mọi chỗ cộng tổng hóa đơn (tổng đơn, thuế, doanh thu) tự ra đúng.
 */
public enum InvoiceType {
    BOOKING,
    EXTRA_FEE,
    ADJUSTMENT
}
