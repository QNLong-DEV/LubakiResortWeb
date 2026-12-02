package com.lubaki.service;

/** Gửi email cho khách (yêu cầu 6: thanh toán, sửa đơn, hủy đơn, trả phòng). */
public interface EmailService {

    /** Đã điền cấu hình SMTP (spring.mail.host) chưa; chưa thì mọi email đều bỏ qua và chỉ ghi log */
    boolean isConfigured();

    /**
     * Gửi một email HTML, có thể kèm một file PDF.
     * attachmentName / attachment = null thì gửi không kèm file. Trả true nếu gửi thành công; lỗi chỉ ghi log.
     */
    boolean send(String to, String subject, String html, String attachmentName, byte[] attachment);
}
