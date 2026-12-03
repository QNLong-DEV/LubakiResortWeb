package com.lubaki.payment.enums;

/** Phương thức thanh toán (Invoices.paymentMethod). */
public enum PaymentMethod {
    CASH,
    BANK_TRANSFER,
    MOCK_CARD,
    MOCK_MOMO,
    /** Thanh toán online qua cổng VNPay (UC17) */
    VNPAY
}
