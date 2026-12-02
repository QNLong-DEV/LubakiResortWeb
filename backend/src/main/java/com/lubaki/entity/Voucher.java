package com.lubaki.entity;

import com.lubaki.enums.VoucherStatus;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "Vouchers",
    uniqueConstraints = {
        @UniqueConstraint(name = "UQ_Vouchers_code", columnNames = {"voucherCode"})
    }
)
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Voucher {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "voucherID")
    private Integer id;

    @Column(name = "voucherCode", nullable = false, length = 50, unique = true)
    private String voucherCode;

    @Column(name = "discountPercent", nullable = false, precision = 5, scale = 2)
        private BigDecimal discountPercent;

    @Column(name = "maxDiscountValue", precision = 12, scale = 2)
    private BigDecimal maxDiscountValue;

    @Column(name = "minValueOfBooking", nullable = false, precision = 12, scale = 2)
    private BigDecimal minValueOfBooking = BigDecimal.ZERO;

    @Column(name = "startAt", nullable = false)
            private LocalDateTime startAt;

    @Column(name = "endAt", nullable = false)
    private LocalDateTime endAt;

    @Column(name = "usageLimit")
    private Integer usageLimit;

    @Column(name = "usageCount", nullable = false)
    private Integer usageCount = 0;

    @Enumerated(EnumType.STRING)

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "status", nullable = false, length = 30)
    private VoucherStatus status = VoucherStatus.ACTIVE;

    @Column(name = "createdAt", nullable = false, columnDefinition = "DATETIME DEFAULT CURRENT_TIMESTAMP")
    private LocalDateTime createdAt;

    // Cờ tính động khi trả API để frontend biết voucher đã từng gắn với đơn đặt phòng nào chưa
    @Transient
    private boolean used;

    // Cờ cho biết voucher đang được gắn với banner khuyến mãi hay không
    @Transient
    private boolean attachedToBanner;



    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (minValueOfBooking == null) {
            minValueOfBooking = BigDecimal.ZERO;
        }
        if (usageCount == null) {
            usageCount = 0;
        }
        if (status == null) {
            status = VoucherStatus.ACTIVE;
        }
    }


}
