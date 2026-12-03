package com.lubaki.chat.realtime;

/**
 * Tên các kênh (topic) STOMP. Trình duyệt SUBSCRIBE vào kênh, backend gửi (convertAndSend) vào kênh.
 *
 * /topic/conversations/{id}   tin mới / đã đọc trong một hộp thoại (khách đang mở hộp thoại đó)
 * /topic/customers/{id}       thay đổi của mọi hộp thoại của một khách (cập nhật danh sách, số tin chưa đọc)
 *                             và thông báo đơn đổi trạng thái (type BOOKING_NOTIFICATION, xem NotificationServiceImpl)
 */
public final class ChatTopics {

    public static final String CONVERSATION_PREFIX = "/topic/conversations/";
    public static final String CUSTOMER_PREFIX = "/topic/customers/";
    public static final String MANAGER_CONVERSATIONS = "/topic/manager/conversations";

    private ChatTopics() {
    }

    public static String conversation(Integer conversationId) {
        return CONVERSATION_PREFIX + conversationId;
    }

    public static String customer(Integer customerId) {
        return CUSTOMER_PREFIX + customerId;
    }
}
