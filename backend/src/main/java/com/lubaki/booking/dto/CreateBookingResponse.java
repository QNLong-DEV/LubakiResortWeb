package com.lubaki.booking.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Kết quả tạo đơn. quote là bảng tính tiền đã dùng để lưu đơn (cùng công thức với API báo giá).
 * totalOfBooking: giá trị đơn chưa thuế; invoiceAmount: số tiền khách phải chuyển khoản (đã gồm thuế).
 */
public record CreateBookingResponse(
        Integer bookingId,
        String bookingCode,
        String status,
        LocalDateTime createdAt,
        LocalDateTime holdExpiresAt,
        BigDecimal totalOfBooking,
        Integer invoiceId,
        String invoiceStatus,
        String paymentMethod,
        BigDecimal invoiceAmount,
        BookingQuoteResponse quote
) {
}
