package com.lubaki.room.dto;

import java.time.LocalDate;

/** Một khoảng lưu trú đã giữ phòng: [checkIn, checkOut), trả phòng và nhận phòng cùng ngày không tính là trùng. */
public record StayRange(LocalDate checkIn, LocalDate checkOut) {
}
