package com.lubaki.review.service.impl;

import com.lubaki.review.dto.CreateReviewRequest;
import com.lubaki.review.dto.PendingReviewResponse;
import com.lubaki.review.dto.ReviewResponse;
import com.lubaki.room.dto.RoomReviewSummary;
import com.lubaki.review.dto.UpdateReviewRequest;
import com.lubaki.account.entity.Account;
import com.lubaki.booking.entity.Booking;
import com.lubaki.booking.entity.BookingDetail;
import com.lubaki.review.entity.Review;
import com.lubaki.review.entity.ReviewEditLog;
import com.lubaki.booking.enums.BookingStatus;
import com.lubaki.booking.repository.BookingDetailRepository;
import com.lubaki.review.repository.ReviewEditLogRepository;
import com.lubaki.review.repository.ReviewRepository;
import com.lubaki.room.repository.RoomRepository;
import com.lubaki.review.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import com.lubaki.booking.service.impl.CustomerBookingServiceImpl;

@Service
@RequiredArgsConstructor
public class ReviewServiceImpl implements ReviewService {

    private static final int ROOM_PAGE_SIZE = 5;

    private final ReviewRepository reviewRepository;
    private final ReviewEditLogRepository reviewEditLogRepository;
    private final BookingDetailRepository bookingDetailRepository;
    private final RoomRepository roomRepository;

    // ======================= UC24: viết đánh giá =======================

    @Override
    @Transactional
    public ReviewResponse create(CreateReviewRequest request) {
        BookingDetail detail = bookingDetailRepository.findById(request.bookingDetailId())
                // BM-06: phòng thuộc đơn của người khác báo như không tồn tại
                .filter(d -> isOwner(d.getBooking(), request.accountId()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy phòng cần đánh giá trong đơn của bạn."));

        // TV-05: chỉ đánh giá phòng thuộc đơn đã trả phòng
        if (detail.getBooking().getStatus() != BookingStatus.CHECKED_OUT) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Chỉ đánh giá được khi đơn đã trả phòng.");
        }
        // Mỗi phòng trong một đơn chỉ đánh giá một lần
        if (reviewRepository.existsByBookingDetail_Id(detail.getId())) {
            throw alreadyReviewed();
        }

        Review review = new Review();
        review.setBookingDetail(detail);
        review.setAccount(detail.getBooking().getAccount());
        review.setRating(request.rating());
        review.setComment(normalize(request.comment()));
        review.setCreateAt(LocalDateTime.now());
        try {
            // saveAndFlush để ràng buộc UNIQUE báo lỗi ngay tại đây khi hai yêu cầu gửi cùng lúc
            return toResponse(reviewRepository.saveAndFlush(review));
        } catch (DataIntegrityViolationException e) {
            throw alreadyReviewed();
        }
    }

    // ======================= UC26: sửa đánh giá (có lưu lịch sử) =======================

    /**
     * UC27: xóa hẳn đánh giá (và lịch sử sửa của nó) để khách viết lại được cho phòng đó:
     * khóa UNIQUE theo dòng phòng của đơn chỉ chặn hai đánh giá cùng tồn tại.
     * Đánh giá của người khác trả 404 như lúc sửa, không lộ là đánh giá có tồn tại.
     */
    @Override
    @Transactional
    public void delete(Integer reviewId, Integer accountId) {
        Review review = reviewRepository.findById(reviewId)
                .filter(r -> r.getAccount().getId().equals(accountId))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đánh giá của bạn."));
        reviewEditLogRepository.deleteByReviewId(review.getId());
        reviewRepository.delete(review);
    }

    @Override
    @Transactional
    public ReviewResponse update(Integer reviewId, UpdateReviewRequest request) {
        Review review = reviewRepository.findById(reviewId)
                .filter(r -> r.getAccount().getId().equals(request.accountId()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đánh giá của bạn."));

        String newComment = normalize(request.comment());
        boolean changed = !review.getRating().equals(request.rating())
                || !Objects.equals(review.getComment(), newComment);
        if (!changed) {
            return toResponse(review); // gửi lại y hệt nội dung cũ thì không ghi lịch sử
        }

        // Lưu nội dung trước và sau khi sửa
        ReviewEditLog log = new ReviewEditLog();
        log.setReview(review);
        log.setAccount(review.getAccount());
        log.setOldRating(review.getRating());
        log.setOldComment(review.getComment());
        log.setNewRating(request.rating());
        log.setNewComment(newComment);
        log.setEditedAt(LocalDateTime.now());
        reviewEditLogRepository.save(log);

        review.setRating(request.rating());
        review.setComment(newComment);
        review.setUpdatedAt(log.getEditedAt());
        return toResponse(reviewRepository.save(review));
    }

    // ======================= UC25: lịch sử đánh giá =======================

    @Override
    @Transactional(readOnly = true)
    public List<ReviewResponse> getMyReviews(Integer accountId) {
        return reviewRepository.findByAccount_IdOrderByCreateAtDescIdDesc(accountId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<PendingReviewResponse> getPendingReviews(Integer accountId) {
        return reviewRepository.findPendingReviewDetails(accountId).stream()
                .map(d -> new PendingReviewResponse(
                        d.getId(),
                        d.getBooking().getId(),
                        CustomerBookingServiceImpl.formatBookingCode(d.getBooking()),
                        d.getRoom().getId(),
                        roomLabel(d),
                        d.getCheckInDate(),
                        d.getCheckOutDate(),
                        d.getNumberOfNight()))
                .toList();
    }

    // ======================= Đánh giá của một phòng =======================

    @Override
    @Transactional(readOnly = true)
    public RoomReviewSummary getRoomReviews(Integer roomId, Integer stars, int page) {
        if (!roomRepository.existsById(roomId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy phòng.");
        }
        if (stars != null && (stars < 1 || stars > 5)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Bộ lọc sao phải từ 1 đến 5.");
        }

        // Số đánh giá theo từng mức sao (5 → 1), điểm trung bình làm tròn 1 chữ số
        Map<Integer, Long> distribution = new LinkedHashMap<>();
        for (int s = 5; s >= 1; s--) {
            distribution.put(s, 0L);
        }
        long total = 0;
        long sum = 0;
        for (Object[] row : reviewRepository.countByRating(roomId)) {
            int rating = ((Number) row[0]).intValue();
            long count = ((Number) row[1]).longValue();
            distribution.put(rating, count);
            total += count;
            sum += rating * count;
        }
        double average = total == 0 ? 0
                : BigDecimal.valueOf(sum).divide(BigDecimal.valueOf(total), 1, RoundingMode.HALF_UP).doubleValue();

        PageRequest pageable = PageRequest.of(Math.max(page, 0), ROOM_PAGE_SIZE,
                Sort.by(Sort.Order.desc("createAt"), Sort.Order.desc("id")));
        Page<Review> result = stars == null
                ? reviewRepository.findByBookingDetail_Room_Id(roomId, pageable)
                : reviewRepository.findByBookingDetail_Room_IdAndRating(roomId, stars, pageable);

        return new RoomReviewSummary(
                roomId,
                average,
                total,
                distribution,
                result.getContent().stream().map(this::toResponse).toList(),
                result.getNumber(),
                result.hasNext());
    }

    // ======================= Hàm phụ =======================

    private ReviewResponse toResponse(Review review) {
        BookingDetail detail = review.getBookingDetail();
        Booking booking = detail.getBooking();
        return new ReviewResponse(
                review.getId(),
                review.getRating(),
                review.getComment(),
                review.getCreateAt(),
                review.getUpdatedAt(),
                review.getUpdatedAt() != null,
                fullName(review.getAccount()),
                detail.getId(),
                booking.getId(),
                CustomerBookingServiceImpl.formatBookingCode(booking),
                detail.getRoom().getId(),
                roomLabel(detail),
                detail.getCheckInDate(),
                detail.getCheckOutDate(),
                detail.getNumberOfNight());
    }

    private static boolean isOwner(Booking booking, Integer accountId) {
        return booking.getAccount() != null && booking.getAccount().getId().equals(accountId);
    }

    /** Nhận xét rỗng hoặc toàn khoảng trắng lưu NULL */
    private static String normalize(String comment) {
        return comment == null || comment.isBlank() ? null : comment.trim();
    }

    private static String roomLabel(BookingDetail detail) {
        return "Phòng " + detail.getRoom().getRoomNumber() + " · " + detail.getRoom().getRoomName();
    }

    /** Họ tên đầy đủ (firstName là họ, lastName là tên); không có thì dùng tên đăng nhập */
    private static String fullName(Account account) {
        String name = Objects.toString(account.getFirstName(), "") + " " + Objects.toString(account.getLastName(), "");
        return name.isBlank() ? account.getUserName() : name.trim();
    }

    private static ResponseStatusException alreadyReviewed() {
        return new ResponseStatusException(HttpStatus.CONFLICT,
                "Phòng này trong đơn đã được đánh giá. Bạn có thể sửa đánh giá trong Lịch sử đánh giá.");
    }
}
