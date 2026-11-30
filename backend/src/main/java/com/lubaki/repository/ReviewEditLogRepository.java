package com.lubaki.repository;

import com.lubaki.entity.ReviewEditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ReviewEditLogRepository extends JpaRepository<ReviewEditLog, Integer> {
    // Chỉ dùng save() để ghi log mỗi lần khách sửa đánh giá (ReviewServiceImpl.update)
}
