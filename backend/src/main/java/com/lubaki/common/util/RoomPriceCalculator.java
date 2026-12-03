package com.lubaki.common.util;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.MonthDay;
import java.util.Set;

/**
 * Quy tắc tính giá phòng theo từng đêm (QTA-05):
 * - Ngày lễ / Tết: 150% giá cơ bản (ưu tiên nếu trùng cuối tuần)
 * - Cuối tuần (Thứ 6, Thứ 7, Chủ nhật): 120% giá cơ bản
 * - Ngày thường (Thứ 2 – Thứ 5): 100% giá cơ bản
 */
public final class RoomPriceCalculator {

    private static final BigDecimal WEEKEND_RATE = new BigDecimal("1.20");
    private static final BigDecimal HOLIDAY_RATE = new BigDecimal("1.50");

    // Các ngày lễ dương lịch cố định hằng năm ở Việt Nam
    private static final Set<MonthDay> FIXED_HOLIDAYS = Set.of(
            MonthDay.of(1, 1),   // Tết Dương lịch
            MonthDay.of(4, 30),  // Giải phóng miền Nam
            MonthDay.of(5, 1),   // Quốc tế Lao động
            MonthDay.of(9, 2)    // Quốc khánh
    );

    // Các ngày Tết Âm lịch & Giỗ Tổ Hùng Vương (âm lịch quy đổi theo năm)
    private static final Set<LocalDate> SPECIAL_HOLIDAYS = Set.of(
            // Năm 2026: Tết Bính Ngọ & Giỗ Tổ
            LocalDate.of(2026, 2, 16), LocalDate.of(2026, 2, 17), LocalDate.of(2026, 2, 18),
            LocalDate.of(2026, 2, 19), LocalDate.of(2026, 2, 20), LocalDate.of(2026, 4, 26),
            // Năm 2027: Tết Đinh Mùi & Giỗ Tổ
            LocalDate.of(2027, 2, 5), LocalDate.of(2027, 2, 6), LocalDate.of(2027, 2, 7),
            LocalDate.of(2027, 2, 8), LocalDate.of(2027, 2, 9), LocalDate.of(2027, 4, 16)
    );

    private RoomPriceCalculator() {
    }

    public static boolean isHoliday(LocalDate date) {
        return FIXED_HOLIDAYS.contains(MonthDay.from(date)) || SPECIAL_HOLIDAYS.contains(date);
    }

    public static boolean isWeekend(LocalDate date) {
        DayOfWeek day = date.getDayOfWeek();
        return day == DayOfWeek.FRIDAY || day == DayOfWeek.SATURDAY || day == DayOfWeek.SUNDAY;
    }

    /** Trả về hệ số giá của một đêm (1.00 / 1.20 / 1.50). */
    public static BigDecimal rateForDate(LocalDate date) {
        if (isHoliday(date)) {
            return HOLIDAY_RATE;
        }
        if (isWeekend(date)) {
            return WEEKEND_RATE;
        }
        return BigDecimal.ONE;
    }

    /** Tính tổng tiền phòng qua từng đêm từ checkInDate (bao gồm) đến checkOutDate (không bao gồm). */
    public static BigDecimal calculateRoomTotal(BigDecimal basePrice, LocalDate checkInDate, LocalDate checkOutDate) {
        if (basePrice == null || checkInDate == null || checkOutDate == null || !checkOutDate.isAfter(checkInDate)) {
            return BigDecimal.ZERO;
        }
        BigDecimal total = BigDecimal.ZERO;
        for (LocalDate day = checkInDate; day.isBefore(checkOutDate); day = day.plusDays(1)) {
            BigDecimal nightPrice = basePrice.multiply(rateForDate(day)).setScale(0, RoundingMode.HALF_UP);
            total = total.add(nightPrice);
        }
        return total;
    }

    /** Đơn giá trung bình mỗi đêm để lưu vào cột BookingDetails.pricePerNight. */
    public static BigDecimal averagePricePerNight(BigDecimal roomTotal, long nights) {
        if (roomTotal == null || nights <= 0) {
            return BigDecimal.ZERO;
        }
        return roomTotal.divide(BigDecimal.valueOf(nights), 2, RoundingMode.HALF_UP);
    }
}
