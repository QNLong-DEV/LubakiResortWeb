package com.lubaki.review.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Một đánh giá, dùng cho trang chi tiết phòng và trang lịch sử đánh giá.
 * edited: đã từng sửa (hiện nhãn "Đã chỉnh sửa"). reviewerName: họ tên đầy đủ của khách.
 */
public record ReviewResponse(
        Integer id,
        Integer rating,
        String comment,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        boolean edited,
        String reviewerName,
        Integer bookingDetailId,
        Integer bookingId,
        String bookingCode,
        Integer roomId,
        String roomLabel,
        LocalDate checkIn,
        LocalDate checkOut,
        Integer numberOfNight
) {
}
