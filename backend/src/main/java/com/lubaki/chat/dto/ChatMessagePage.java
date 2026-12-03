package com.lubaki.chat.dto;

import java.util.List;

/** Một trang lịch sử tin nhắn, cũ đến mới. hasMore = còn tin cũ hơn để tải tiếp. */
public record ChatMessagePage(List<CustomerChatMessageResponse> messages, boolean hasMore) {
}
