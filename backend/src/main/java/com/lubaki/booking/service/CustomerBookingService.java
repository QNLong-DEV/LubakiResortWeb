package com.lubaki.booking.service;

import com.lubaki.booking.dto.CreateBookingRequest;
import com.lubaki.booking.dto.CreateBookingResponse;

/** Nghiệp vụ đặt phòng của khách hàng. */
public interface CustomerBookingService {

    /**
     * Tạo đơn PENDING: lưu Bookings, BookingDetails, BookingServices, hóa đơn BOOKING (UNPAID)
     * và tăng lượt dùng voucher. Mọi bước chạy trong 1 transaction.
     */
    CreateBookingResponse createBooking(CreateBookingRequest request);
}
