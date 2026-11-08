package com.lubaki.enums;

/**
 * Loại hóa đơn (Invoices.invoiceType).
 * BOOKING: tiền phòng + dịch vụ - giảm giá, có thuế, lập khi đặt phòng.
 * EXTRA_FEE: phụ thu phát sinh, không tính thuế, lập khi khách trả phòng.
 */
public enum InvoiceType {
    BOOKING,
    EXTRA_FEE
}
