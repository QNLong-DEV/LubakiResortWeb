package com.lubaki.statistics.dto;

import java.math.BigDecimal;

public interface DailyPenaltyRow {
    String getNgay(); // định dạng yyyy-MM-dd
    BigDecimal getDoanhThuPhiPhat();
}
