package com.lubaki.voucher.repository;

import com.lubaki.booking.enums.BookingStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import com.lubaki.voucher.entity.Voucher;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface VoucherRepository extends JpaRepository<Voucher, Integer> {

    Optional<Voucher> findByVoucherCode(String voucherCode);

    boolean existsByVoucherCodeIgnoreCase(String voucherCode);

    boolean existsByVoucherCodeIgnoreCaseAndIdNot(String voucherCode, Integer id);

    // Khóa voucher khi tạo đơn để lượt dùng cuối cùng không bị 2 đơn cùng lấy
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT v FROM Voucher v WHERE v.voucherCode = :code")
    Optional<Voucher> lockByVoucherCode(@Param("code") String code);

    @Query("""
            SELECT v FROM Voucher v
            WHERE v.status = com.lubaki.voucher.enums.VoucherStatus.ACTIVE
              AND v.startAt <= :now AND v.endAt >= :now
              AND (v.usageLimit IS NULL OR v.usageCount < v.usageLimit)
            ORDER BY v.id
            """)
    List<Voucher> findAvailable(@Param("now") LocalDateTime now);

    @Query("""
            SELECT v FROM Voucher v
            WHERE v.status = com.lubaki.voucher.enums.VoucherStatus.ACTIVE
              AND v.startAt <= :now AND v.endAt >= :now
              AND (v.usageLimit IS NULL OR v.usageCount < v.usageLimit)
              AND NOT EXISTS (SELECT 1 FROM Booking b
                              WHERE b.voucher = v AND b.account.id = :accountId
                                AND b.status IN :usedStatuses)
            ORDER BY v.id
            """)
    List<Voucher> findAvailableForAccount(@Param("now") LocalDateTime now,
                                          @Param("accountId") Integer accountId,
                                          @Param("usedStatuses") Collection<BookingStatus> usedStatuses);

    @Modifying
    @Query("UPDATE Voucher v SET v.usageCount = v.usageCount - 1 WHERE v.id = :id AND v.usageCount > 0")
    int releaseUsage(@Param("id") Integer id);

    @Modifying
    @Query(value = "DELETE FROM PromotionalProgramImages WHERE voucherID = :voucherId", nativeQuery = true)
    void unlinkPromotionalImages(@Param("voucherId") Integer voucherId);

}
