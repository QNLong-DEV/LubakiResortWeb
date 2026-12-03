package com.lubaki.service;

import com.lubaki.dto.CreateBookingRequest;
import com.lubaki.dto.CreateBookingResponse;
import com.lubaki.enums.PaymentMethod;

/** Nghiệp vụ đặt phòng của khách hàng. */
public interface CustomerBookingService {

    /**
     * Tạo đơn PENDING: lưu Bookings, BookingDetails, BookingServices, hóa đơn BOOKING (UNPAID)
     * và tăng lượt dùng voucher. Mọi bước chạy trong 1 transaction.
     */
    CreateBookingResponse createBooking(CreateBookingRequest request);

    /**
     * Phiên bản cho phép chỉ định phương thức thanh toán ban đầu trên hóa đơn
     * (ví dụ null khi quản lý tạo đơn tại quầy, BANK_TRANSFER khi khách đặt online).
     */
    CreateBookingResponse createBooking(CreateBookingRequest request, PaymentMethod initialPaymentMethod);
}
