package com.lubaki.service;

import com.lubaki.entity.Booking;
import com.lubaki.entity.BookingCancellation;

import java.math.BigDecimal;

/** Dịch vụ gửi email thông báo cho khách hàng. */
public interface EmailService {
    /** Gửi email xác nhận hủy phòng và thông tin hoàn tiền (UC16). Trả true nếu gửi thành công. */
    boolean sendCancellationEmail(Booking booking, BookingCancellation cancellation);

    /** Gửi email thông báo đơn đã được quản lý xác nhận thanh toán (UC33). */
    boolean sendBookingConfirmedEmail(Booking booking);

    /** Gửi email thông báo đơn bị quản lý từ chối kèm lý do và hoàn tiền nếu có (UC33). */
    boolean sendBookingRejectedEmail(Booking booking, String reason, BigDecimal refundAmount);

    /** Gửi báo cáo thống kê (kèm file Excel nếu có) về email của quản lý (UC58). */
    void sendReportEmail(String toEmail, String managerName, String subject, String body,
                         byte[] attachmentBytes, String attachmentName);
}
