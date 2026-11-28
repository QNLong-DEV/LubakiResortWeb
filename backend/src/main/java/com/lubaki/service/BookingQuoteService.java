package com.lubaki.service;

import com.lubaki.dto.BookingQuoteRequest;
import com.lubaki.dto.BookingQuoteResponse;

public interface BookingQuoteService {
    BookingQuoteResponse quote(BookingQuoteRequest request);

    /**
     * Báo giá cho đơn đang được cập nhật (UC13). Khác quote() ở hai điểm:
     * - lịch cũ của chính đơn bookingId không bị tính là trùng;
     * - voucher (của chính đơn) chỉ kiểm tra lại giá trị đơn tối thiểu (QTE-04), không xét hạn dùng,
     *   số lượt hay "đã dùng" vì đơn này đã dùng voucher từ lúc đặt.
     */
    BookingQuoteResponse quoteForModification(BookingQuoteRequest request, Integer bookingId);
}
