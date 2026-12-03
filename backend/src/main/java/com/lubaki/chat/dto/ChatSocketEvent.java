package com.lubaki.chat.dto;

/**
 * Gói tin backend đẩy qua WebSocket.
 *
 * type:         MESSAGE (có tin mới) | READ (khách đã đọc tin của nhân viên)
 * message:      tin vừa lưu (chỉ có khi type = MESSAGE)
 * conversation: hộp thoại sau khi cập nhật (tin cuối, số tin chưa đọc) để danh sách hộp thoại tự đổi
 */
public record ChatSocketEvent(
        String type,
        Integer conversationId,
        CustomerChatMessageResponse message,
        CustomerConversationResponse conversation
) {
}
