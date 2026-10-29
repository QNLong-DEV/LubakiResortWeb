package com.lubaki.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "Vouchers",
    uniqueConstraints = {
        @UniqueConstraint(name = "UQ_Vouchers_code", columnNames = {"voucherCode"})
    }
)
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

    @Column(name = "status", nullable = false, length = 30)
    private String status = "ACTIVE";

    @Column(name = "createdAt", nullable = false, columnDefinition = "DATETIME DEFAULT CURRENT_TIMESTAMP")
    private LocalDateTime createdAt;

    public Voucher() {}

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
            status = "ACTIVE";
        }
    }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getVoucherCode() { return voucherCode; }
    public void setVoucherCode(String voucherCode) { this.voucherCode = voucherCode; }

    public BigDecimal getDiscountPercent() { return discountPercent; }
    public void setDiscountPercent(BigDecimal discountPercent) { this.discountPercent = discountPercent; }

    public BigDecimal getMaxDiscountValue() { return maxDiscountValue; }
    public void setMaxDiscountValue(BigDecimal maxDiscountValue) { this.maxDiscountValue = maxDiscountValue; }

    public BigDecimal getMinValueOfBooking() { return minValueOfBooking; }
    public void setMinValueOfBooking(BigDecimal minValueOfBooking) { this.minValueOfBooking = minValueOfBooking; }

    public LocalDateTime getStartAt() { return startAt; }
    public void setStartAt(LocalDateTime startAt) { this.startAt = startAt; }

    public LocalDateTime getEndAt() { return endAt; }
    public void setEndAt(LocalDateTime endAt) { this.endAt = endAt; }

    public Integer getUsageLimit() { return usageLimit; }
    public void setUsageLimit(Integer usageLimit) { this.usageLimit = usageLimit; }

    public Integer getUsageCount() { return usageCount; }
    public void setUsageCount(Integer usageCount) { this.usageCount = usageCount; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
