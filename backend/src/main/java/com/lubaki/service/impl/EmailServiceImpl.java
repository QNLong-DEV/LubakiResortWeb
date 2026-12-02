package com.lubaki.service.impl;

import com.lubaki.entity.Booking;
import com.lubaki.entity.BookingCancellation;
import com.lubaki.service.EmailService;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpStatus;
import org.springframework.mail.MailAuthenticationException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailServiceImpl implements EmailService {

    private static final DateTimeFormatter DATE_TIME_FMT = DateTimeFormatter.ofPattern("HH:mm dd/MM/yyyy");
    private final ObjectProvider<JavaMailSender> mailSenderProvider;

    @Value("${spring.mail.username:}")
    private String fromAddress;

    @Value("${spring.mail.host:}")
    private String mailHost;

    @Value("${spring.mail.password:}")
    private String mailPassword;

    @Override
    public boolean sendCancellationEmail(Booking booking, BookingCancellation cancellation) {
        String bookingCode = CustomerBookingServiceImpl.formatBookingCode(booking);
        String subject = "[Lubaki Resort] Xác nhận hủy đơn đặt phòng " + bookingCode;
        String body = buildCancellationBody(booking, cancellation, bookingCode);
        return sendTextEmail(booking, subject, body);
    }

    @Override
    public boolean sendBookingConfirmedEmail(Booking booking) {
        String bookingCode = CustomerBookingServiceImpl.formatBookingCode(booking);
        String customerName = booking.getNameOfCustomer() != null ? booking.getNameOfCustomer() : "Quý khách";
        String subject = "[Lubaki Resort] Xác nhận đặt phòng thành công " + bookingCode;
        String body = String.format(
                "Kính chào %s,%n%n"
                        + "Đơn đặt phòng %s của Quý khách tại Lubaki Resort đã được xác nhận thanh toán.%n"
                        + "Giờ nhận phòng tiêu chuẩn: 14:00 · Giờ trả phòng tiêu chuẩn: 12:00.%n%n"
                        + "Trân trọng,%n"
                        + "Lubaki Resort",
                customerName, bookingCode
        );
        return sendTextEmail(booking, subject, body);
    }

    @Override
    public boolean sendBookingRejectedEmail(Booking booking, String reason, BigDecimal refundAmount) {
        String bookingCode = CustomerBookingServiceImpl.formatBookingCode(booking);
        String customerName = booking.getNameOfCustomer() != null ? booking.getNameOfCustomer() : "Quý khách";
        String refundLine = refundAmount != null && refundAmount.signum() > 0
                ? String.format("- Hoàn tiền 100%%: %s (dự kiến hoàn về tài khoản đã thanh toán trong 5-10 ngày)%n",
                        formatVnd(refundAmount))
                : "";
        String subject = "[Lubaki Resort] Thông báo từ chối đơn đặt phòng " + bookingCode;
        String body = String.format(
                "Kính chào %s,%n%n"
                        + "Rất tiếc, đơn đặt phòng %s của Quý khách đã bị từ chối.%n"
                        + "- Lý do: %s%n"
                        + "%s%n"
                        + "Nếu cần hỗ trợ thêm, Quý khách vui lòng nhắn tin trực tiếp với bộ phận quản lý trên website.%n%n"
                        + "Trân trọng,%n"
                        + "Lubaki Resort",
                customerName, bookingCode, reason != null ? reason : "", refundLine
        );
        return sendTextEmail(booking, subject, body);
    }

    private boolean sendTextEmail(Booking booking, String subject, String body) {
        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null || mailHost == null || mailHost.isBlank()) {
            log.info("[EmailService] Bỏ qua gửi email đơn #{} vì chưa cấu hình spring.mail.host.", booking.getId());
            return false;
        }

        String recipient = resolveRecipient(booking);
        if (recipient == null) {
            log.warn("[EmailService] Không tìm thấy email người nhận cho đơn #{}.", booking.getId());
            return false;
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            if (fromAddress != null && !fromAddress.isBlank()) {
                message.setFrom(fromAddress);
            }
            message.setTo(recipient);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
            return true;
        } catch (Exception ex) {
            log.warn("[EmailService] Gửi email đơn #{} thất bại: {}", booking.getId(), ex.getMessage());
            return false;
        }
    }

    @Override
    public void sendReportEmail(String toEmail, String managerName, String subject, String body,
                                byte[] attachmentBytes, String attachmentName) {
        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null || mailHost == null || mailHost.isBlank()
                || fromAddress == null || fromAddress.isBlank()
                || mailPassword == null || mailPassword.isBlank()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Chưa cấu hình đủ SMTP (MAIL_HOST, MAIL_USERNAME, MAIL_PASSWORD) trong application-secret.properties.");
        }
        if (toEmail == null || toEmail.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Tài khoản quản lý chưa có địa chỉ email.");
        }

        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            boolean hasAttachment = attachmentBytes != null && attachmentBytes.length > 0;
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, hasAttachment, "UTF-8");

            if (fromAddress != null && !fromAddress.isBlank()) {
                helper.setFrom(fromAddress.trim());
            }
            helper.setTo(toEmail.trim());
            helper.setSubject(subject);
            helper.setText(body != null ? body : "", false);

            if (hasAttachment) {
                String safeName = (attachmentName == null || attachmentName.isBlank())
                        ? "Bao-cao-Lubaki.xlsx"
                        : attachmentName;
                helper.addAttachment(safeName, new ByteArrayResource(attachmentBytes));
            }
            mailSender.send(mimeMessage);
        } catch (MailAuthenticationException ex) {
            log.warn("[EmailService] Xác thực SMTP thất bại khi gửi báo cáo tới {}: {}", toEmail, ex.getMessage());
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "Sai tài khoản hoặc Mật khẩu ứng dụng (App Password) Gmail. Vui lòng kiểm tra MAIL_USERNAME và MAIL_PASSWORD.");
        } catch (Exception ex) {
            log.warn("[EmailService] Gửi báo cáo tới {} thất bại: {}", toEmail, ex.getMessage());
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR,
                    "Không thể gửi email báo cáo (" + ex.getClass().getSimpleName() + "). Vui lòng kiểm tra lại cấu hình SMTP.");
        }
    }

    private static String resolveRecipient(Booking booking) {
        if (booking.getEmailOfCustomer() != null && !booking.getEmailOfCustomer().isBlank()) {
            return booking.getEmailOfCustomer().trim();
        }
        if (booking.getAccount() != null && booking.getAccount().getEmail() != null
                && !booking.getAccount().getEmail().isBlank()) {
            return booking.getAccount().getEmail().trim();
        }
        return null;
    }

    private static String buildCancellationBody(Booking booking, BookingCancellation cancellation, String bookingCode) {
        String customerName = booking.getNameOfCustomer() != null ? booking.getNameOfCustomer() : "Quý khách";
        String cancelledAt = cancellation.getCancelledAt() != null
                ? cancellation.getCancelledAt().format(DATE_TIME_FMT)
                : "";
        String refundLine = cancellation.getRefundAmount().signum() > 0
                ? String.format("- Số tiền hoàn lại: %s (dự kiến hoàn về tài khoản đã thanh toán trong 5-10 ngày)%n",
                        formatVnd(cancellation.getRefundAmount()))
                : "- Số tiền hoàn lại: 0 đ (không có khoản hoàn lại)\n";

        String noteLine = cancellation.getNote() != null && !cancellation.getNote().isBlank()
                ? "- Ghi chú: " + cancellation.getNote() + "\n"
                : "";

        return String.format(
                "Kính chào %s,%n%n"
                        + "Lubaki Resort xác nhận đơn đặt phòng %s của Quý khách đã được hủy thành công.%n%n"
                        + "Thông tin chi tiết:%n"
                        + "- Thời điểm hủy: %s%n"
                        + "- Lý do hủy: %s%n"
                        + "%s"
                        + "- Số tiền đã thanh toán: %s%n"
                        + "- Phí hủy phòng (%s%%): %s%n"
                        + "%s%n"
                        + "Trân trọng,%n"
                        + "Lubaki Resort",
                customerName,
                bookingCode,
                cancelledAt,
                cancellation.getReason(),
                noteLine,
                formatVnd(cancellation.getPaidAmount()),
                cancellation.getPenaltyPercent().stripTrailingZeros().toPlainString(),
                formatVnd(cancellation.getPenaltyAmount()),
                refundLine
        );
    }

    private static String formatVnd(BigDecimal amount) {
        NumberFormat nf = NumberFormat.getNumberInstance(Locale.forLanguageTag("vi-VN"));
        return nf.format(amount != null ? amount : BigDecimal.ZERO) + " đ";
    }
}
