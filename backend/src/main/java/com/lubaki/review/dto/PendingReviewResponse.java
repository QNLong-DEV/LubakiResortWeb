package com.lubaki.review.dto;

import java.time.LocalDate;

/** Phòng thuộc đơn đã trả phòng nhưng khách chưa đánh giá (tab "Chờ đánh giá"). */
public record PendingReviewResponse(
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
