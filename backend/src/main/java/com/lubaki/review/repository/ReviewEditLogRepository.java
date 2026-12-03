package com.lubaki.review.repository;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.lubaki.review.entity.ReviewEditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ReviewEditLogRepository extends JpaRepository<ReviewEditLog, Integer> {
    // save(): ghi log mỗi lần khách sửa đánh giá (ReviewServiceImpl.update)

    // UC27: xóa lịch sử sửa trước khi xóa đánh giá (khóa ngoại FK_ReviewEditLogs_Reviews)
    // flush + clear: các bản ghi log đang nằm trong bộ nhớ JPA cũng bị bỏ, không còn trỏ tới đánh giá sắp xóa
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("DELETE FROM ReviewEditLog l WHERE l.review.id = :reviewId")
    int deleteByReviewId(@Param("reviewId") Integer reviewId);
}
