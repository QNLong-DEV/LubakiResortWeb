package com.lubaki.booking.service;

import com.lubaki.booking.dto.CustomerOrderResponse;

import java.util.List;

/** Đọc đơn đặt phòng của khách hàng. */
public interface CustomerBookingQueryService {

    /** API #8 – lịch sử đặt phòng của tài khoản, đơn mới nhất trước. */
    List<CustomerOrderResponse> getMyBookings(Integer accountId);

    /** API #9 – chi tiết một đơn; đơn không thuộc tài khoản thì báo không tìm thấy. */
    CustomerOrderResponse getMyBooking(Integer bookingId, Integer accountId);
}
