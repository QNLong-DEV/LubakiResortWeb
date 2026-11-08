package com.lubaki.repository;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import com.lubaki.entity.Voucher;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface VoucherRepository extends JpaRepository<Voucher, Integer> {

    Optional<Voucher> findByVoucherCode(String voucherCode);

    // Khóa voucher khi tạo đơn để lượt dùng cuối cùng không bị 2 đơn cùng lấy
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT v FROM Voucher v WHERE v.voucherCode = :code")
    Optional<Voucher> lockByVoucherCode(@Param("code") String code);

    @Query("""
            SELECT v FROM Voucher v
            WHERE v.status = com.lubaki.enums.VoucherStatus.ACTIVE
              AND v.startAt <= :now AND v.endAt >= :now
              AND (v.usageLimit IS NULL OR v.usageCount < v.usageLimit)
            ORDER BY v.id
            """)
    List<Voucher> findAvailable(@Param("now") LocalDateTime now);
    
}
