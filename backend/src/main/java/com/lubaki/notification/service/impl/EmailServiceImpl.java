package com.lubaki.notification.service.impl;

import com.lubaki.booking.entity.Booking;
import com.lubaki.notification.service.EmailService;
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
import java.nio.charset.StandardCharsets;
import java.text.NumberFormat;
import java.util.Locale;
import com.lubaki.booking.service.impl.CustomerBookingServiceImpl;

/**
 * Gửi email qua SMTP (Gmail của project: MAIL_HOST, MAIL_USERNAME, MAIL_PASSWORD trong file bí mật / .env).
 *   - send(...)                        email HTML cho khách, có thể kèm phiếu PDF (BookingMailListener gọi)
 *   - sendBookingConfirmed/Rejected    email chữ khi quản lý xác nhận / từ chối đơn
 *   - sendReportEmail                  báo cáo thống kê cho quản lý, báo lỗi rõ ràng nếu SMTP sai
 * Email cho khách: chưa cấu hình SMTP thì bỏ qua và ghi log, để máy chưa có mật khẩu mail vẫn chạy mọi chức năng.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class EmailServiceImpl implements EmailService {

    private final ObjectProvider<JavaMailSender> mailSenderProvider;

    @Value("${spring.mail.username:}")
    private String fromAddress;

    @Value("${spring.mail.host:}")
    private String mailHost;

    @Value("${spring.mail.password:}")
    private String mailPassword;

    /** Tên người gửi hiển thị trong hộp thư (mặc định giống ResortInfo) */
    @Value("${RESORT_NAME:Lubaki Resort}")
    private String senderName;

    /** Host mặc định là smtp.gmail.com nên phải có đủ tài khoản và mật khẩu ứng dụng mới coi là đã cấu hình */
    @Override
    public boolean isConfigured() {
        return notBlank(mailHost) && notBlank(fromAddress) && notBlank(mailPassword)
                && mailSenderProvider.getIfAvailable() != null;
    }

    /** Bản chữ thường của email HTML: bỏ phần head/style, xuống dòng theo khối, bỏ thẻ, gom dòng trống. */
    static String htmlToPlainText(String html) {
        if (html == null) {
            return "";
        }
        String text = html
                .replaceAll("(?is)<(head|style|script)[^>]*>.*?</\\1>", "")
                .replaceAll("(?is)<a[^>]*href=\"([^\"]+)\"[^>]*>(.*?)</a>", "$2 ($1)")
                .replaceAll("(?i)<br\\s*/?>", "\n")
                .replaceAll("(?i)</(p|div|tr|h[1-6]|li|table)>", "\n")
                .replaceAll("(?i)</t[dh]>", "  ")
                .replaceAll("<[^>]+>", "")
                .replace("&nbsp;", " ").replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">")
                .replace("&quot;", "\"").replace("&#39;", "'");
        StringBuilder out = new StringBuilder();
        boolean lastBlank = true;
        for (String line : text.split("\n")) {
            String trimmed = line.replaceAll("[ \\t]+", " ").trim();
            if (trimmed.isEmpty()) {
                if (!lastBlank) {
                    out.append('\n');
                }
                lastBlank = true;
            } else {
                out.append(trimmed).append('\n');
                lastBlank = false;
            }
        }
        return out.toString().trim();
    }

    private static boolean notBlank(String value) {
        return value != null && !value.isBlank();
    }

    // ============================ email cho khách ============================

    @Override
    public boolean send(String to, String subject, String html, String attachmentName, byte[] attachment) {
        if (!isConfigured()) {
            log.info("[Email] Bỏ qua \"{}\" vì chưa cấu hình đủ MAIL_HOST / MAIL_USERNAME / MAIL_PASSWORD", subject);
            return false;
        }
        if (to == null || to.isBlank()) {
            log.warn("[Email] Không có địa chỉ người nhận cho \"{}\"", subject);
            return false;
        }
        try {
            JavaMailSender sender = mailSenderProvider.getObject();
            MimeMessage message = sender.createMimeMessage();
            // multipart: có cả bản chữ thường lẫn bản HTML (thư chỉ có HTML dễ bị bộ lọc thư rác chấm điểm xấu)
            MimeMessageHelper helper = new MimeMessageHelper(message, true, StandardCharsets.UTF_8.name());
            if (fromAddress != null && !fromAddress.isBlank()) {
                helper.setFrom(fromAddress.trim(), senderName != null ? senderName : "Lubaki Resort");
                helper.setReplyTo(fromAddress.trim());
            }
            helper.setTo(to.trim());
            helper.setSubject(subject);
            helper.setText(htmlToPlainText(html), html);
            if (attachment != null && attachmentName != null) {
                helper.addAttachment(attachmentName, new ByteArrayResource(attachment), "application/pdf");
            }
            sender.send(message);
            log.info("[Email] Đã gửi \"{}\"", subject);
            return true;
        } catch (Exception ex) {
            log.warn("[Email] Gửi \"{}\" thất bại: {}", subject, ex.getMessage());
            return false;
        }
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
        if (!isConfigured()) {
            log.info("[EmailService] Bỏ qua gửi email đơn #{} vì chưa cấu hình đủ SMTP.", booking.getId());
            return false;
        }
        JavaMailSender mailSender = mailSenderProvider.getObject();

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

    // ============================ báo cáo cho quản lý ============================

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
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, hasAttachment, StandardCharsets.UTF_8.name());

            if (fromAddress != null && !fromAddress.isBlank()) {
                helper.setFrom(fromAddress.trim(), senderName != null ? senderName : "Lubaki Resort");
                helper.setReplyTo(fromAddress.trim());
            }
            helper.setTo(toEmail.trim());
            helper.setSubject(subject);

            String rawBody = body != null ? body : "";
            String trimmedBody = rawBody.trim().toLowerCase(Locale.ROOT);
            if (trimmedBody.startsWith("<!doctype") || trimmedBody.startsWith("<html")) {
                helper.setText(htmlToPlainText(rawBody), rawBody);
            } else {
                helper.setText(rawBody, false);
            }

            if (hasAttachment) {
                String safeName = (attachmentName == null || attachmentName.isBlank())
                        ? "Bao-cao-Lubaki.xlsx"
                        : attachmentName;
                String lowerName = safeName.toLowerCase(Locale.ROOT);
                String contentType = lowerName.endsWith(".pdf")
                        ? "application/pdf"
                        : lowerName.endsWith(".xlsx")
                            ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                            : "application/octet-stream";
                helper.addAttachment(safeName, new ByteArrayResource(attachmentBytes), contentType);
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

    // ============================ tiện ích ============================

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

    private static String formatVnd(BigDecimal amount) {
        NumberFormat nf = NumberFormat.getNumberInstance(Locale.forLanguageTag("vi-VN"));
        return nf.format(amount != null ? amount : BigDecimal.ZERO) + " đ";
    }
}
