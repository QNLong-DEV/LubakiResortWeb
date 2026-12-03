package com.lubaki.booking.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.List;

// Client chỉ gửi mã phòng, ngày, mã dịch vụ và số lượng. Giá luôn lấy từ database.
public record BookingQuoteRequest(
        @NotEmpty(message = "Đơn cần có ít nhất một phòng")
        List<@Valid RoomItem> rooms,
        List<@Valid ServiceItem> services,
        String voucherCode,
        Integer accountId
) {

    public record RoomItem(
            @NotNull(message = "Thiếu mã phòng") Integer roomId,
            @NotNull(message = "Thiếu ngày check-in") LocalDate checkInDate,
            @NotNull(message = "Thiếu ngày check-out") LocalDate checkOutDate
    ) {}

    public record ServiceItem(
            @NotNull(message = "Thiếu mã dịch vụ") Integer serviceId,
            @NotNull(message = "Thiếu số lượng")
            @Min(value = 1, message = "Số lượng phải lớn hơn 0") Integer quantity
    ) {}
}
