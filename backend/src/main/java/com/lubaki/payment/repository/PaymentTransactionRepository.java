package com.lubaki.payment.repository;

import com.lubaki.payment.entity.PaymentTransaction;
import com.lubaki.payment.enums.PaymentTransactionStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentTransactionRepository extends JpaRepository<PaymentTransaction, Integer> {

    /**
     * Khóa dòng giao dịch khi xử lý kết quả: IPN và Return URL có thể tới cùng lúc,
     * lần thứ hai phải chờ lần đầu xong rồi thấy trạng thái đã đổi -> không ghi nhận tiền hai lần.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT t FROM PaymentTransaction t WHERE t.txnRef = :txnRef")
    Optional<PaymentTransaction> lockByTxnRef(@Param("txnRef") String txnRef);

    Optional<PaymentTransaction> findByTxnRef(String txnRef);

    /** Các lần thanh toán còn đang chờ kết quả của một đơn (dùng khi đối soát trước lúc cho đơn hết hạn) */
    List<PaymentTransaction> findByBooking_IdAndStatus(Integer bookingId, PaymentTransactionStatus status);
}
