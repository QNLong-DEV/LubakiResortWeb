package com.lubaki.room.dto;

import java.time.LocalDate;
import java.util.List;

/**
 * Kết quả kiểm tra phòng trống (GET /api/rooms/{id}/availability).
 * available/message: chỉ có giá trị khi khách truyền checkIn và checkOut.
 * bookedRanges: các khoảng ngày sắp tới đang giữ phòng (đơn PENDING, CONFIRMED, CHECKED_IN),
 * để frontend tự kiểm tra các ngày khác mà không cần gọi lại API.
 */
public record RoomAvailabilityResponse(
        Integer roomId,
        LocalDate checkIn,
        LocalDate checkOut,
        Boolean available,
        String message,
        List<StayRange> bookedRanges
) {
}
