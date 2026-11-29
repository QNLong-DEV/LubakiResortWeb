package com.lubaki.service;

import com.lubaki.entity.Booking;
import com.lubaki.entity.BookingCancellation;

/** Dịch vụ gửi email thông báo cho khách hàng. */
public interface EmailService {
    /** Gửi email xác nhận hủy phòng và thông tin hoàn tiền (UC16). Trả true nếu gửi thành công. */
    boolean sendCancellationEmail(Booking booking, BookingCancellation cancellation);
}
