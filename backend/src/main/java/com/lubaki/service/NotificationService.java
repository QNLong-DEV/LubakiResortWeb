package com.lubaki.service;

import com.lubaki.dto.NotificationDtos.UnreadNotifications;
import com.lubaki.event.BookingChangedEvent;

/** Thông báo đơn đổi trạng thái cho khách (yêu cầu 8: huy hiệu trên Navbar) */
public interface NotificationService {

    /** Ghi thông báo nếu thay đổi do hệ thống / quản lý làm, rồi đẩy số mới qua WebSocket */
    void recordAndPush(BookingChangedEvent event);

    UnreadNotifications getUnread(Integer accountId);

    /** Khách mở trang lịch sử đặt phòng: mọi thông báo coi như đã xem */
    void markAllRead(Integer accountId);
}
