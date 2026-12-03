package com.lubaki.review.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Khách viết đánh giá cho một phòng thuộc đơn đã trả phòng (POST /api/reviews, UC24). */
public record CreateReviewRequest(
        @NotNull(message = "Thiếu tài khoản") Integer accountId,
        @NotNull(message = "Thiếu phòng cần đánh giá") Integer bookingDetailId,
        @NotNull(message = "Vui lòng chọn số sao")
        @Min(value = 1, message = "Số sao từ 1 đến 5")
        @Max(value = 5, message = "Số sao từ 1 đến 5") Integer rating,
        @Size(max = 1000, message = "Nhận xét tối đa 1000 ký tự") String comment
) {
}
