package com.lubaki.booking.enums;

import java.util.EnumSet;
import java.util.Set;

/** Trạng thái đơn đặt phòng (Bookings.status). */
public enum BookingStatus {
    PENDING,
    CONFIRMED,
    CHECKED_IN,
    CHECKED_OUT,
    CANCELLED,
    REJECTED,
    EXPIRED;

    /** Các trạng thái đơn đang giữ phòng: phòng không thể nhận đơn khác trùng ngày. */
    public static final Set<BookingStatus> HOLDING_ROOM = EnumSet.of(PENDING, CONFIRMED, CHECKED_IN);
    public static final Set<BookingStatus> VOUCHER_USED = EnumSet.of(PENDING, CONFIRMED, CHECKED_IN, CHECKED_OUT);
}
