package com.lubaki.booking.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Yêu cầu hủy đơn đặt phòng từ khách hàng (UC16). */
public record CancelBookingRequest(
        @NotNull(message = "Thiếu mã tài khoản.")
        Integer accountId,

        @NotBlank(message = "Vui lòng chọn lý do hủy phòng.")
        @Size(max = 255, message = "Lý do hủy tối đa 255 ký tự.")
        String reason,

        @Size(max = 500, message = "Thông tin bổ sung tối đa 500 ký tự.")
        String note
) {}
