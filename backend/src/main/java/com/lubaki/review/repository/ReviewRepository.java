package com.lubaki.review.repository;

import com.lubaki.booking.entity.BookingDetail;
import com.lubaki.review.entity.Review;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Integer> {

    boolean existsByBookingDetail_Id(Integer bookingDetailId);

    /** Đánh giá của các phòng trong đơn (trang chi tiết đơn hiện nút "Đánh giá" / "Sửa đánh giá") */
    List<Review> findByBookingDetail_IdIn(Collection<Integer> bookingDetailIds);

    /** Lịch sử đánh giá của khách, mới nhất trước */
    @EntityGraph(attributePaths = {"account", "bookingDetail", "bookingDetail.room", "bookingDetail.booking"})
    List<Review> findByAccount_IdOrderByCreateAtDescIdDesc(Integer accountId);

    /** Đánh giá của một phòng, có chia trang */
    @EntityGraph(attributePaths = {"account", "bookingDetail", "bookingDetail.room", "bookingDetail.booking"})
    Page<Review> findByBookingDetail_Room_Id(Integer roomId, Pageable pageable);

    /** Đánh giá của một phòng theo đúng số sao */
    @EntityGraph(attributePaths = {"account", "bookingDetail", "bookingDetail.room", "bookingDetail.booking"})
    Page<Review> findByBookingDetail_Room_IdAndRating(Integer roomId, Integer rating, Pageable pageable);

    /** Số đánh giá theo từng mức sao của một phòng: mỗi dòng [rating, số lượng] */
    @Query("SELECT r.rating, COUNT(r) FROM Review r WHERE r.bookingDetail.room.id = :roomId GROUP BY r.rating")
    List<Object[]> countByRating(@Param("roomId") Integer roomId);

    /** Phòng thuộc đơn đã trả phòng của khách mà chưa có đánh giá (trả phòng gần nhất trước) */
    @Query("""
            SELECT d FROM BookingDetail d
            JOIN FETCH d.room
            JOIN FETCH d.booking b
            WHERE b.account.id = :accountId
              AND b.status = com.lubaki.booking.enums.BookingStatus.CHECKED_OUT
              AND NOT EXISTS (SELECT 1 FROM Review r WHERE r.bookingDetail = d)
            ORDER BY d.checkOutDate DESC, d.id DESC
            """)
    List<BookingDetail> findPendingReviewDetails(@Param("accountId") Integer accountId);

    /** Lấy danh sách đánh giá kèm hạng phòng & số phòng trong kỳ cho AI phân tích (không lấy PII) */
    @Query("""
            SELECT r FROM Review r
            JOIN FETCH r.bookingDetail bd
            JOIN FETCH bd.room rm
            JOIN FETCH rm.roomType rt
            WHERE r.createAt BETWEEN :startAt AND :endAt
            ORDER BY r.createAt DESC
            """)
    List<Review> findForAiInsight(@Param("startAt") LocalDateTime startAt, @Param("endAt") LocalDateTime endAt);
}
