package com.lubaki.booking.dto;

import com.lubaki.booking.dto.BookingQuoteRequest.RoomItem;
import com.lubaki.booking.dto.BookingQuoteRequest.ServiceItem;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

/**
 * Khách tạo đơn đặt phòng (POST /api/bookings).
 * Client chỉ gửi mã phòng, ngày, mã dịch vụ, số lượng và mã voucher. Mọi giá tiền lấy từ database.
 */
public record CreateBookingRequest(
        @NotNull(message = "Thiếu tài khoản đặt phòng") Integer accountId,
        @NotBlank(message = "Vui lòng nhập họ tên người liên hệ")
        @Size(max = 200, message = "Họ tên tối đa 200 ký tự") String nameOfCustomer,
        @Size(max = 30, message = "Số điện thoại tối đa 30 ký tự") String phoneOfCustomer,
        @Email(message = "Email không hợp lệ")
        @Size(max = 255, message = "Email tối đa 255 ký tự") String emailOfCustomer,
        @NotNull(message = "Thiếu số lượng khách")
        @Min(value = 1, message = "Số khách phải lớn hơn 0") Integer amountOfPeople,
        @NotEmpty(message = "Đơn cần có ít nhất một phòng")
        List<@Valid RoomItem> rooms,
        List<@Valid ServiceItem> services,
        String voucherCode
) {
}
