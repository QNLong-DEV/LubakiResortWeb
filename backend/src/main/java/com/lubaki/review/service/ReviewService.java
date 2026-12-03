package com.lubaki.review.service;

import com.lubaki.review.dto.CreateReviewRequest;
import com.lubaki.review.dto.PendingReviewResponse;
import com.lubaki.review.dto.ReviewResponse;
import com.lubaki.room.dto.RoomReviewSummary;
import com.lubaki.review.dto.UpdateReviewRequest;

import java.util.List;

/** Đánh giá phòng (UC24 viết, UC25 xem lịch sử, UC26 sửa, UC27 xóa). */
public interface ReviewService {

    ReviewResponse create(CreateReviewRequest request);

    ReviewResponse update(Integer reviewId, UpdateReviewRequest request);

    /** UC27: khách xóa đánh giá của chính mình; phòng đó quay lại danh sách chờ đánh giá */
    void delete(Integer reviewId, Integer accountId);

    List<ReviewResponse> getMyReviews(Integer accountId);

    List<PendingReviewResponse> getPendingReviews(Integer accountId);

    /** stars = null: mọi mức sao; page bắt đầu từ 0 */
    RoomReviewSummary getRoomReviews(Integer roomId, Integer stars, int page);
}
