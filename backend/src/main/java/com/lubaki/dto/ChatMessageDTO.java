package com.lubaki.dto;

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
}
