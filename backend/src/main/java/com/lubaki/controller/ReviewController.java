package com.lubaki.controller;

import com.lubaki.dto.CreateReviewRequest;
import com.lubaki.dto.PendingReviewResponse;
import com.lubaki.dto.ReviewResponse;
import com.lubaki.dto.UpdateReviewRequest;
import com.lubaki.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Đánh giá phòng phía khách (UC24 - UC26). Danh sách đánh giá của một phòng ở
 * RoomController: GET /api/rooms/{id}/reviews.
 * Chưa có JWT nên accountId gửi kèm; service luôn kiểm tra quyền sở hữu (BM-06).
 */
@RestController
@RequestMapping("/api/reviews")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    // UC25 - lịch sử đánh giá của tôi
    @GetMapping("/me")
    public List<ReviewResponse> getMyReviews(@RequestParam("accountId") Integer accountId) {
        return reviewService.getMyReviews(accountId);
    }

    // Phòng đã trả phòng nhưng chưa đánh giá
    @GetMapping("/pending")
    public List<PendingReviewResponse> getPendingReviews(@RequestParam("accountId") Integer accountId) {
        return reviewService.getPendingReviews(accountId);
    }

    // UC24 - viết đánh giá
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReviewResponse create(@Valid @RequestBody CreateReviewRequest request) {
        return reviewService.create(request);
    }

    // UC26 - sửa đánh giá (mỗi lần sửa lưu lịch sử trong ReviewEditLogs)
    @PutMapping("/{id}")
    public ReviewResponse update(@PathVariable("id") Integer reviewId,
                                 @Valid @RequestBody UpdateReviewRequest request) {
        return reviewService.update(reviewId, request);
    }
}
