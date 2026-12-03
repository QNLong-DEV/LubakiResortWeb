package com.lubaki.chat.enums;

/**
 * Loại tin nhắn (ChatMessages.messageType).
 * TEXT: tin nhắn thường. TIME_CHANGE: yêu cầu đổi giờ nhận / trả phòng (chi tiết ở bảng TimeChangeRequests).
 */
public enum ChatMessageType {
    TEXT,
    TIME_CHANGE
}
