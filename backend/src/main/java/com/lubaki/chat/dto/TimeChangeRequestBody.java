package com.lubaki.chat.dto;

import com.lubaki.booking.enums.TimeChangeType;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalTime;

/** Khách gửi yêu cầu đổi giờ trong hộp thoại của đơn (POST /api/conversations/{id}/time-change-requests). */
public record TimeChangeRequestBody(
        @NotNull(message = "Thiếu tài khoản") Integer accountId,
        @NotNull(message = "Vui lòng chọn phòng") Integer bookingDetailId,
        @NotNull(message = "Vui lòng chọn nhận phòng sớm hoặc trả phòng muộn") TimeChangeType type,
        @NotNull(message = "Vui lòng chọn giờ mong muốn") LocalTime requestedTime,
        @Size(max = 200, message = "Lý do tối đa 200 ký tự") String reason,
        @Size(max = 64, message = "Mã tin nhắn không hợp lệ") String clientMessageId
) {
}
