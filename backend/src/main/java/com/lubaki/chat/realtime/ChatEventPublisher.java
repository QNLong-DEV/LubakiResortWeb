package com.lubaki.chat.realtime;

import com.lubaki.chat.dto.ChatSocketEvent;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

/**
 * Đẩy thay đổi chat tới trình duyệt qua WebSocket.
 *
 * AFTER_COMMIT: chỉ gửi khi tin đã chắc chắn lưu vào database. Nếu transaction bị hoàn tác (lỗi),
 * sự kiện không được gửi, nên trình duyệt không bao giờ thấy một tin "ma" không có trong database.
 */
@Component
@RequiredArgsConstructor
public class ChatEventPublisher {

    private final SimpMessagingTemplate messagingTemplate;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    public void push(ChatPushEvent event) {
        ChatSocketEvent payload = new ChatSocketEvent(
                event.type(), event.conversationId(), event.message(), event.conversation());

        // Người đang mở hộp thoại: nhận tin mới / trạng thái đã đọc
        messagingTemplate.convertAndSend(ChatTopics.conversation(event.conversationId()), payload);
        // Danh sách hộp thoại của khách: cập nhật tin cuối, số tin chưa đọc
        messagingTemplate.convertAndSend(ChatTopics.customer(event.customerId()), payload);
        // Màn hình quản lý: nhận tin mới và hội thoại mới theo thời gian thực
        messagingTemplate.convertAndSend(ChatTopics.MANAGER_CONVERSATIONS, payload);
    }
}
