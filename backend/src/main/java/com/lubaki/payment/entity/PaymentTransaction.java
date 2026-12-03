package com.lubaki.payment.entity;

import com.lubaki.payment.enums.PaymentTransactionStatus;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import com.lubaki.booking.entity.Booking;

/**
 * Một lần khách bấm "Thanh toán qua VNPay" (bảng PaymentTransactions).
 * Một đơn có thể có nhiều dòng (thử lại sau khi hủy giữa chừng), nhưng chỉ tối đa một dòng SUCCESS.
 */
@Entity
@Table(name = "PaymentTransactions")
@Data
@NoArgsConstructor
public class PaymentTransaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "transactionID")
    private Integer id;

    /** Mã gửi sang VNPay (vnp_TxnRef), VNPay trả lại đúng mã này khi báo kết quả */
    @Column(name = "txnRef", nullable = false, length = 50, unique = true)
    private String txnRef;

    @Column(name = "gateway", nullable = false, length = 30)
    private String gateway;

    @Column(name = "amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private PaymentTransactionStatus status;

    @Column(name = "gatewayTransactionNo", length = 50)
    private String gatewayTransactionNo;

    @Column(name = "bankCode", length = 30)
    private String bankCode;

    @Column(name = "responseCode", length = 10)
    private String responseCode;

    /** Tiền đã về nhưng đơn không còn chờ thanh toán (hết hạn / đã hủy) -> nhân viên phải hoàn tiền */
    @Column(name = "needsRefund", nullable = false)
    private Boolean needsRefund = false;

    @Column(name = "rawData", columnDefinition = "LONGTEXT")
    private String rawData;

    @Column(name = "createdAt", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "paidAt")
    private LocalDateTime paidAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "bookingID", nullable = false)
    private Booking booking;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "invoiceID", nullable = false)
    private Invoice invoice;

    @PrePersist
    void onCreate() {
        if (createdAt == null) createdAt = LocalDateTime.now();
    }
}
