package com.lubaki.review.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Khách sửa đánh giá của mình (PUT /api/reviews/{id}, UC26). */
public record UpdateReviewRequest(
        @NotNull(message = "Thiếu tài khoản") Integer accountId,
        @NotNull(message = "Vui lòng chọn số sao")
        @Min(value = 1, message = "Số sao từ 1 đến 5")
        @Max(value = 5, message = "Số sao từ 1 đến 5") Integer rating,
        @Size(max = 1000, message = "Nhận xét tối đa 1000 ký tự") String comment
) {
}
