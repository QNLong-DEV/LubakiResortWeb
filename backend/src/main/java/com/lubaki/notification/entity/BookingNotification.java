package com.lubaki.notification.entity;

import com.lubaki.booking.enums.BookingStatus;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import com.lubaki.account.entity.Account;
import com.lubaki.booking.entity.Booking;

/**
 * Thông báo "đơn vừa đổi trạng thái" cho khách (bảng BookingNotifications).
 * Ghi khi hệ thống hoặc quản lý đổi trạng thái đơn (xác nhận, từ chối, hết hạn, nhận / trả phòng...).
 * readAt = null là khách chưa xem; khách mở trang "Lịch sử đặt phòng" thì đánh dấu đã xem hết.
 */
@Entity
@Table(name = "BookingNotifications")
@Getter
@Setter
@NoArgsConstructor
public class BookingNotification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "notificationID")
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "bookingID", nullable = false)
    private Booking booking;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "accountID", nullable = false)
    private Account account;

    @Enumerated(EnumType.STRING)
    @Column(name = "fromStatus", nullable = false, length = 30)
    private BookingStatus fromStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "toStatus", nullable = false, length = 30)
    private BookingStatus toStatus;

    @Column(name = "eventType", nullable = false, length = 30)
    private String eventType;

    @Column(name = "createdAt", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "readAt")
    private LocalDateTime readAt;
}
