package com.lubaki.booking.entity;

import com.lubaki.booking.enums.TimeChangeStatus;
import com.lubaki.booking.enums.TimeChangeType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.time.LocalTime;
import com.lubaki.chat.entity.ChatMessage;

/**
 * Yêu cầu đổi giờ nhận / trả phòng khách gửi qua hộp thoại của đơn (QTA-03).
 * Mỗi yêu cầu gắn với một tin nhắn TIME_CHANGE và một phòng (BookingDetails) của đơn.
 */
@Entity
@Table(name = "TimeChangeRequests")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class TimeChangeRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "requestID")
    private Integer id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "messageID", nullable = false, unique = true, foreignKey = @ForeignKey(name = "FK_TimeChangeRequests_ChatMessages"))
    private ChatMessage message;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "bookingDetailID", nullable = false, foreignKey = @ForeignKey(name = "FK_TimeChangeRequests_BookingDetails"))
    private BookingDetail bookingDetail;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "type", nullable = false, length = 20)
    private TimeChangeType type;

    @Column(name = "requestedTime", nullable = false)
    private LocalTime requestedTime;

    @Column(name = "reason", length = 200)
    private String reason;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "status", nullable = false, length = 20)
    private TimeChangeStatus status = TimeChangeStatus.PENDING;

    @Column(name = "createdAt", nullable = false, columnDefinition = "DATETIME DEFAULT CURRENT_TIMESTAMP")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (status == null) {
            status = TimeChangeStatus.PENDING;
        }
    }
}
