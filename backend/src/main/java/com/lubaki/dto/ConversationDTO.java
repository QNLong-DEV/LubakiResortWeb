package com.lubaki.dto;

import java.time.LocalDateTime;

public interface ConversationDTO {
    Integer getConversationID();
    String getStatus();
    LocalDateTime getCreatedAt();

    // Thông tin khách hàng
    Integer getCustomerID();
    String getCustomerName();
    String getCustomerPhone();
    String getCustomerEmail();

    // Tin nhắn mới nhất & Số tin chưa đọc
    String getLastMessage();
    LocalDateTime getLastMessageAt();
    Integer getUnreadCount();
}
