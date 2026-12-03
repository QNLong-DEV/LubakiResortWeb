package com.lubaki.dto;

public interface VoucherStatDTO {
    String getVoucherCode();
    Double getDiscountPercent();
    Integer getUsageLimit();
    Integer getUsedCount();
    Double getTotalRevenue();
    Double getTotalDiscount();
}
