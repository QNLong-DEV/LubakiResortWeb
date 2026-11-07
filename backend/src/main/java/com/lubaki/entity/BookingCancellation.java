package com.lubaki.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "BookingCancellations",
        uniqueConstraints = @UniqueConstraint(name = "UQ_BookingCancellations_booking", columnNames = "bookingID"))
public class BookingCancellation {

    public static final String REFUND_PENDING = "PENDING";
    public static final String REFUND_AWAITING_VERIFICATION = "AWAITING_VERIFICATION";
    public static final String REFUND_NOT_REQUIRED = "NOT_REQUIRED";
    public static final String REFUND_COMPLETED = "REFUNDED";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "cancellationID")
    private Integer id;

    @Column(name = "reason", nullable = false, length = 255)
    private String reason;

    @Column(name = "note", length = 500)
    private String note;

    @Column(name = "cancelledAt", nullable = false, columnDefinition = "DATETIME DEFAULT CURRENT_TIMESTAMP")
    private LocalDateTime cancelledAt;

    @Column(name = "penaltyPercent", nullable = false, precision = 5, scale = 2)
    private BigDecimal penaltyPercent;

    @Column(name = "penaltyAmount", nullable = false, precision = 12, scale = 2)
    private BigDecimal penaltyAmount;

    @Column(name = "paidAmount", nullable = false, precision = 12, scale = 2)
    private BigDecimal paidAmount;

    @Column(name = "refundAmount", nullable = false, precision = 12, scale = 2)
    private BigDecimal refundAmount;

    @Column(name = "refundStatus", nullable = false, length = 30)
    private String refundStatus;

    @Column(name = "refundedAt")
    private LocalDateTime refundedAt;

    @Column(name = "emailSentAt")
    private LocalDateTime emailSentAt;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "bookingID", nullable = false, foreignKey = @ForeignKey(name = "FK_BookingCancellations_Bookings"))
    @JsonIgnore
    private Booking booking;

    // Người thực hiện hủy: khách hàng tự hủy hoặc nhân viên ghi nhận khách không đến
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "cancelledBy", nullable = false, foreignKey = @ForeignKey(name = "FK_BookingCancellations_Accounts"))
    @JsonIgnore
    private Account cancelledBy;

    public BookingCancellation() {}

    @PrePersist
    protected void onCreate() {
        if (cancelledAt == null) {
            cancelledAt = LocalDateTime.now();
        }
    }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }

    public LocalDateTime getCancelledAt() { return cancelledAt; }
    public void setCancelledAt(LocalDateTime cancelledAt) { this.cancelledAt = cancelledAt; }

    public BigDecimal getPenaltyPercent() { return penaltyPercent; }
    public void setPenaltyPercent(BigDecimal penaltyPercent) { this.penaltyPercent = penaltyPercent; }

    public BigDecimal getPenaltyAmount() { return penaltyAmount; }
    public void setPenaltyAmount(BigDecimal penaltyAmount) { this.penaltyAmount = penaltyAmount; }

    public BigDecimal getPaidAmount() { return paidAmount; }
    public void setPaidAmount(BigDecimal paidAmount) { this.paidAmount = paidAmount; }

    public BigDecimal getRefundAmount() { return refundAmount; }
    public void setRefundAmount(BigDecimal refundAmount) { this.refundAmount = refundAmount; }

    public String getRefundStatus() { return refundStatus; }
    public void setRefundStatus(String refundStatus) { this.refundStatus = refundStatus; }

    public LocalDateTime getRefundedAt() { return refundedAt; }
    public void setRefundedAt(LocalDateTime refundedAt) { this.refundedAt = refundedAt; }

    public LocalDateTime getEmailSentAt() { return emailSentAt; }
    public void setEmailSentAt(LocalDateTime emailSentAt) { this.emailSentAt = emailSentAt; }

    public Booking getBooking() { return booking; }
    public void setBooking(Booking booking) { this.booking = booking; }

    public Account getCancelledBy() { return cancelledBy; }
    public void setCancelledBy(Account cancelledBy) { this.cancelledBy = cancelledBy; }
}
