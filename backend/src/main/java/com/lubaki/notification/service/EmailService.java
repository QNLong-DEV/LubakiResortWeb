package com.lubaki.notification.service;

import com.lubaki.booking.entity.Booking;

import java.math.BigDecimal;

/**
 * Gửi email: cho khách khi đơn thay đổi, và báo cáo cho quản lý.
 * Email kèm phiếu PDF khi thanh toán / sửa / hủy / trả phòng do BookingMailListener soạn rồi gọi send(...).
 */
public interface    EmailService {

    /** Đã điền cấu hình SMTP (spring.mail.host) chưa; chưa thì email cho khách bỏ qua và chỉ ghi log */
    boolean isConfigured();

    /**
     * Gửi một email HTML, có thể kèm một file PDF (yêu cầu 6).
     * attachmentName / attachment = null thì gửi không kèm file. Trả true nếu gửi thành công; lỗi chỉ ghi log.
     */
    boolean send(String to, String subject, String html, String attachmentName, byte[] attachment);

    /** Gửi email thông báo đơn đã được quản lý xác nhận thanh toán (UC33). */
    boolean sendBookingConfirmedEmail(Booking booking);

    /** Gửi email thông báo đơn bị quản lý từ chối kèm lý do và hoàn tiền nếu có (UC33). */
    boolean sendBookingRejectedEmail(Booking booking, String reason, BigDecimal refundAmount);

    /** Gửi báo cáo thống kê (kèm file Excel nếu có) về email của quản lý (UC58). */
    void sendReportEmail(String toEmail, String managerName, String subject, String body,
                         byte[] attachmentBytes, String attachmentName);
}
