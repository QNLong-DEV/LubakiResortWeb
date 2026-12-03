package com.lubaki.statistics.dto;

import java.math.BigDecimal;

public record RevenuePointDTO(
        String label,
        BigDecimal doanhThuBooking,
        BigDecimal doanhThuPhuThu,
        BigDecimal doanhThuPhiPhat
) {
}