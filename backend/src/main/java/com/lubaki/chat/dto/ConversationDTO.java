package com.lubaki.chat.dto;

import java.time.LocalDateTime;

public interface ConversationDTO {
    Integer getConversationID();
    String getStatus();
    LocalDateTime getCreatedAt();

    // Đơn đặt phòng gắn với cuộc hội thoại (null nếu là Trao đổi chung)
    Integer getBookingID();
    // Thông tin khách hàng
    Integer getCustomerID();
    // Quản lý phụ trách cuộc hội thoại (có thể null nếu chưa có người nhận)
    Integer getManagerID();
    String getCustomerName();
    String getCustomerPhone();
    String getCustomerEmail();

    // Tin nhắn mới nhất & Số tin chưa đọc
    String getLastMessage();
    LocalDateTime getLastMessageAt();
    Integer getUnreadCount();
}
