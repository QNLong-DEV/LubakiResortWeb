package com.lubaki.statistics.dto;

import java.math.BigDecimal;

public interface DailyStayRow {
    String getNgay(); // định dạng yyyy-MM-dd
    BigDecimal getDoanhThuBooking();
    BigDecimal getDoanhThuPhuThu();
}
