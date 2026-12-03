package com.lubaki.chat.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Khách gửi tin nhắn (POST /api/conversations/{id}/messages). */
public record SendChatMessageRequest(
        @NotNull(message = "Thiếu tài khoản") Integer accountId,
        @NotBlank(message = "Nội dung tin nhắn không được để trống")
        @Size(max = 2000, message = "Tin nhắn tối đa 2000 ký tự") String content,
        @Size(max = 64, message = "Mã tin nhắn không hợp lệ") String clientMessageId
) {
}
