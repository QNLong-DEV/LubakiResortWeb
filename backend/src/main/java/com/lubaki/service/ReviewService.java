package com.lubaki.service;

import com.lubaki.dto.CreateReviewRequest;
import com.lubaki.dto.PendingReviewResponse;
import com.lubaki.dto.ReviewResponse;
import com.lubaki.dto.RoomReviewSummary;
import com.lubaki.dto.UpdateReviewRequest;

import java.util.List;

/** Đánh giá phòng (UC24 viết, UC25 xem lịch sử, UC26 sửa). Xóa đánh giá (UC27) làm sau. */
public interface ReviewService {

    ReviewResponse create(CreateReviewRequest request);

    ReviewResponse update(Integer reviewId, UpdateReviewRequest request);

    List<ReviewResponse> getMyReviews(Integer accountId);

    List<PendingReviewResponse> getPendingReviews(Integer accountId);

    /** stars = null: mọi mức sao; page bắt đầu từ 0 */
    RoomReviewSummary getRoomReviews(Integer roomId, Integer stars, int page);
}
