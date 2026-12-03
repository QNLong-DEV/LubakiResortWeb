package com.lubaki.review.controller;

import com.lubaki.review.dto.CreateReviewRequest;
import com.lubaki.review.dto.PendingReviewResponse;
import com.lubaki.review.dto.ReviewResponse;
import com.lubaki.review.dto.UpdateReviewRequest;
import com.lubaki.common.security.CustomUserDetails;
import com.lubaki.common.security.SecurityUtils;
import com.lubaki.review.service.ReviewService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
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
@Tag(name = "07. Reviews (Khách hàng)", description = "Xem, tạo, sửa và xóa đánh giá phòng sau trả phòng")
public class ReviewController {

    private final ReviewService reviewService;

    @GetMapping("/me")
    public List<ReviewResponse> getMyReviews(@RequestParam("accountId") Integer accountId,
                                             @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, accountId);
        return reviewService.getMyReviews(accountId);
    }

    @GetMapping("/pending")
    public List<PendingReviewResponse> getPendingReviews(@RequestParam("accountId") Integer accountId,
                                                         @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, accountId);
        return reviewService.getPendingReviews(accountId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReviewResponse create(@Valid @RequestBody CreateReviewRequest request,
                                 @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, request.accountId());
        return reviewService.create(request);
    }

    @PutMapping("/{id}")
    public ReviewResponse update(@PathVariable("id") Integer reviewId,
                                 @Valid @RequestBody UpdateReviewRequest request,
                                 @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, request.accountId());
        return reviewService.update(reviewId, request);
    }

    // UC27: xóa đánh giá của chính mình
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable("id") Integer reviewId,
                       @RequestParam("accountId") Integer accountId,
                       @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, accountId);
        reviewService.delete(reviewId, accountId);
    }
}
