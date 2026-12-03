package com.lubaki.booking.dto;

import java.math.BigDecimal;

/**
 * Kết quả tính đơn sau khi cập nhật (UC13), dùng cho bảng so sánh trên giao diện.
 *
 * quote:          đơn mới (phòng, dịch vụ, giảm giá, thuế, tổng) tính từ database
 * oldTotal:       số tiền của hóa đơn đặt phòng hiện tại (đã gồm thuế)
 * newTotal:       tổng đơn mới (đã gồm thuế) = quote.total
 * difference:     newTotal - oldTotal. Dương: khách trả thêm; âm: khách được hoàn lại (QTE-05)
 * voucherKept:    voucher cũ còn áp dụng được cho đơn mới không (QTE-04)
 * voucherMessage: lý do bỏ voucher; null khi đơn không có voucher hoặc voucher vẫn giữ được
 */
public record BookingModificationResponse(
        BookingQuoteResponse quote,
        BigDecimal oldTotal,
        BigDecimal newTotal,
        BigDecimal difference,
        boolean voucherKept,
        String voucherMessage
) {
}
