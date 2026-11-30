package com.lubaki.dto;

public interface VoucherStatDTO {
    String getVoucherCode();
    Double getDiscountPercent();
    Integer getUsedCount();
    Double getTotalRevenue();
    Double getTotalDiscount();
}
