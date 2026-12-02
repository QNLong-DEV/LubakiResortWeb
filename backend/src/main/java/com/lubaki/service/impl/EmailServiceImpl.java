package com.lubaki.service.impl;

import com.lubaki.receipt.ResortInfo;
import com.lubaki.service.EmailService;
import jakarta.mail.internet.MimeMessage;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;

/**
 * Gửi email qua SMTP (Gmail riêng của project: MAIL_HOST, MAIL_USERNAME, MAIL_PASSWORD trong file bí mật / .env).
 * Chưa cấu hình SMTP thì bỏ qua và ghi log, để máy chưa có mật khẩu mail vẫn chạy được mọi chức năng.
 */
@Slf4j
@Service
public class EmailServiceImpl implements EmailService {

    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final ResortInfo resort;
    private final String fromAddress;
    private final String mailHost;

    public EmailServiceImpl(ObjectProvider<JavaMailSender> mailSenderProvider, ResortInfo resort,
                            @Value("${spring.mail.username:}") String fromAddress,
                            @Value("${spring.mail.host:}") String mailHost) {
        this.mailSenderProvider = mailSenderProvider;
        this.resort = resort;
        this.fromAddress = fromAddress;
        this.mailHost = mailHost;
    }

    @Override
    public boolean isConfigured() {
        return mailHost != null && !mailHost.isBlank() && mailSenderProvider.getIfAvailable() != null;
    }

    @Override
    public boolean send(String to, String subject, String html, String attachmentName, byte[] attachment) {
        if (!isConfigured()) {
            log.info("[Email] Bỏ qua \"{}\" vì chưa cấu hình spring.mail.host", subject);
            return false;
        }
        if (to == null || to.isBlank()) {
            log.warn("[Email] Không có địa chỉ người nhận cho \"{}\"", subject);
            return false;
        }
        try {
            JavaMailSender sender = mailSenderProvider.getObject();
            MimeMessage message = sender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, attachment != null, StandardCharsets.UTF_8.name());
            if (fromAddress != null && !fromAddress.isBlank()) {
                helper.setFrom(fromAddress, resort.name());
            }
            helper.setTo(to.trim());
            helper.setSubject(subject);
            helper.setText(html, true);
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
}
