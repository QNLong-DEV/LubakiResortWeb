package com.lubaki.room.dto;

import java.util.List;
import java.util.Map;
import com.lubaki.review.dto.ReviewResponse;

/**
 * Đánh giá của một phòng (GET /api/rooms/{roomId}/reviews).
 * average / total / distribution tính trên toàn bộ đánh giá của phòng (không phụ thuộc bộ lọc sao);
 * reviews là một trang theo bộ lọc, mới nhất trước.
 */
public record RoomReviewSummary(
        Integer roomId,
        double average,
        long total,
        Map<Integer, Long> distribution,
        List<ReviewResponse> reviews,
        int page,
        boolean hasMore
) {
}
