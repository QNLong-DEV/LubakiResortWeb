package com.lubaki.notification.dto;

import java.util.List;

/** Dữ liệu thông báo đổi trạng thái đơn (Navbar, trang lịch sử đặt phòng) */
public final class NotificationDtos {

    private NotificationDtos() {
    }

    /** count = số đơn có thay đổi chưa xem; bookingIds = các đơn đó, để trang lịch sử tô nổi */
    public record UnreadNotifications(int count, List<Integer> bookingIds) {
    }

    /**
     * Tin đẩy qua WebSocket kênh /topic/customers/{accountId} khi có thông báo mới.
     * Dùng chung kênh với chat nên có trường type để frontend phân biệt.
     */
    public record NotificationPush(String type, Integer bookingId, String toStatus, int unreadCount) {
        public static final String TYPE = "BOOKING_NOTIFICATION";
    }
}
