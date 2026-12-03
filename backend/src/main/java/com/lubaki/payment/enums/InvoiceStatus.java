package com.lubaki.payment.enums;

/** Trạng thái hóa đơn (Invoices.status). */
public enum InvoiceStatus {
    UNPAID,
    PAID,
    EXPIRED,
    REFUNDED,
    /** Hóa đơn chênh lệch chưa thu / hoàn bị hủy theo đơn (khách hủy, quản lý từ chối, khách không đến) */
    CANCELLED
}
