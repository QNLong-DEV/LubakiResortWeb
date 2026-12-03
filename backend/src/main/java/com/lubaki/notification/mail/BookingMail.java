package com.lubaki.notification.mail;

/**
 * Một email đã soạn xong, chờ gửi. attachment = null thì gửi không kèm phiếu.
 * cancellationId khác null khi là email hủy đơn, để ghi lại thời điểm đã gửi (BookingCancellations.emailSentAt).
 */
public record BookingMail(String to, String subject, String html, String attachmentName, byte[] attachment,
                          Integer cancellationId) {
}
