package com.lubaki.statistics.dto;

/** Doanh thu theo quy tắc QTJ-01, QTJ-02 (xem StaticsRepository). */
public interface StaticsDTO {
    Double getDoanhThuBooking();   // lưu trú, theo ngày check-out
    Double getDoanhThuPhuThu();    // phụ thu, theo ngày check-out
    Double getDoanhThuPhiPhat();   // phí phạt hủy / không đến, theo ngày hủy
    Double getTotalDoanhThu();     // tổng của ba khoản trên
}
