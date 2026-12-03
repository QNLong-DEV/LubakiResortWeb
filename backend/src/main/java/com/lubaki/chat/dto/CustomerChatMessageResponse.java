package com.lubaki.chat.dto;

import java.time.LocalDateTime;

/**
 * Một tin nhắn trong hộp thoại của khách (REST và WebSocket dùng chung dạng này).
 *
 * clientMessageId: mã trình duyệt tạo khi gửi, dùng để thay tin "đang gửi" bằng tin đã lưu và chống lưu trùng.
 * fromCustomer:    true nếu khách gửi, false nếu nhân viên gửi.
 * timeChange:      chỉ có khi type = TIME_CHANGE.
 */
public record CustomerChatMessageResponse(
        Integer id,
        Integer conversationId,
        String clientMessageId,
        String type,
        String content,
        boolean fromCustomer,
        String senderName,
        boolean isRead,
        LocalDateTime createdAt,
        TimeChangeView timeChange
) {
    /** Chi tiết yêu cầu đổi giờ hiển thị trong thẻ yêu cầu */
    public record TimeChangeView(
            Integer id,
            String type,
            Integer bookingDetailId,
            String roomLabel,
            String date,
            String time,
            String reason,
            String status
    ) {}
}
