package com.lubaki.booking.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * UC18: thanh toán lại đơn đã hết hạn giữ phòng.
 * voucherCode: mã muốn dùng (có thể là mã cũ của đơn, mã khác, hoặc null / rỗng = không dùng voucher).
 */
public record RepayBookingRequest(
        @NotNull(message = "Thiếu mã tài khoản.")
        Integer accountId,
        @Size(max = 50, message = "Mã voucher tối đa 50 ký tự.")
        String voucherCode
) {
}
