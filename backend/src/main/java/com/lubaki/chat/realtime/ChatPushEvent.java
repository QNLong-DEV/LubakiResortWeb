package com.lubaki.chat.realtime;

import com.lubaki.chat.dto.CustomerChatMessageResponse;
import com.lubaki.chat.dto.CustomerConversationResponse;

/**
 * Sự kiện nội bộ (Spring ApplicationEvent) phát ra khi dữ liệu chat thay đổi trong transaction.
 * ChatEventPublisher chỉ gửi nó qua WebSocket SAU KHI transaction commit thành công.
 * Payload được dựng sẵn trong transaction, nên lúc gửi không cần đọc lại database.
 */
public record ChatPushEvent(
        String type,
        Integer conversationId,
        Integer customerId,
        CustomerChatMessageResponse message,
        CustomerConversationResponse conversation
) {
    public static final String MESSAGE = "MESSAGE";
    public static final String READ = "READ";
}
