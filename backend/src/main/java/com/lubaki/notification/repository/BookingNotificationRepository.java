package com.lubaki.notification.repository;

import com.lubaki.notification.entity.BookingNotification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface BookingNotificationRepository extends JpaRepository<BookingNotification, Integer> {

    /** Các đơn có thay đổi khách chưa xem: số phần tử chính là con số trên huy hiệu Navbar */
    @Query("SELECT DISTINCT n.booking.id FROM BookingNotification n "
            + "WHERE n.account.id = :accountId AND n.readAt IS NULL ORDER BY n.booking.id DESC")
    List<Integer> findUnreadBookingIds(@Param("accountId") Integer accountId);

    @Modifying
    @Query("UPDATE BookingNotification n SET n.readAt = :readAt WHERE n.account.id = :accountId AND n.readAt IS NULL")
    int markAllRead(@Param("accountId") Integer accountId, @Param("readAt") LocalDateTime readAt);
}
