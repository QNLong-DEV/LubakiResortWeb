package com.lubaki.chat.dto;

import java.time.LocalDateTime;

public interface ChatMessageDTO {
    Integer getMessageID();
    Integer getConversationID();
    String getContent();
    Boolean getIsRead();
    LocalDateTime getCreatedAt();

    // Thông tin người gửi
    Integer getAccountID();
    String getSenderName();
    String getSenderRole();

    // Yêu cầu đổi giờ nhận/trả phòng (nếu tin nhắn là loại TIME_CHANGE)
    Integer getTimeChangeRequestId();
    String getTimeChangeType();
    String getTimeChangeTime();
    String getTimeChangeStatus();
}
