package com.lubaki.service;

import com.lubaki.dto.CreateBookingRequest;
import com.lubaki.dto.CreateBookingResponse;

/** Nghiệp vụ đặt phòng của khách hàng. */
public interface CustomerBookingService {

    /**
     * Tạo đơn PENDING: lưu Bookings, BookingDetails, BookingServices, hóa đơn BOOKING (UNPAID)
     * và tăng lượt dùng voucher. Mọi bước chạy trong 1 transaction.
     */
    CreateBookingResponse createBooking(CreateBookingRequest request);
}
