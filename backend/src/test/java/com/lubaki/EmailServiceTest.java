package com.lubaki;

import com.lubaki.statistics.controller.StaticsManagerController;
import com.lubaki.account.entity.Account;
import com.lubaki.account.enums.AccountRole;
import com.lubaki.account.enums.AccountStatus;
import com.lubaki.account.repository.AccountRepository;
import com.lubaki.common.security.CustomUserDetails;
import com.lubaki.notification.service.EmailService;
import com.lubaki.notification.service.impl.EmailServiceImpl;
import com.lubaki.activitylog.service.ActivityLogManagerService;
import com.lubaki.statistics.service.StaticsManagerService;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.http.HttpStatus;
import org.springframework.mail.MailAuthenticationException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;
import java.util.Properties;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

public class EmailServiceTest {

    @SuppressWarnings("unchecked")
    private EmailServiceImpl createService(JavaMailSender mailSender, String host, String user, String pass) {
        ObjectProvider<JavaMailSender> provider = mock(ObjectProvider.class);
        when(provider.getIfAvailable()).thenReturn(mailSender);
        EmailServiceImpl service = new EmailServiceImpl(provider);
        ReflectionTestUtils.setField(service, "mailHost", host);
        ReflectionTestUtils.setField(service, "fromAddress", user);
        ReflectionTestUtils.setField(service, "mailPassword", pass);
        return service;
    }

    @Test
    void sendReportEmail_missingSmtpConfig_throws503() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        EmailServiceImpl service = createService(mailSender, "smtp.gmail.com", "sender@gmail.com", "");

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () ->
                service.sendReportEmail("to@gmail.com", "Quản lý", "Tiêu đề", "Nội dung", null, null));
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, ex.getStatusCode());
    }

    @Test
    void sendReportEmail_badGmailAppPassword_throws502WithHint() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        when(mailSender.createMimeMessage()).thenReturn(new MimeMessage(Session.getInstance(new Properties())));
        doThrow(new MailAuthenticationException("535-5.7.8 Username and Password not accepted"))
                .when(mailSender).send(any(MimeMessage.class));

        EmailServiceImpl service = createService(mailSender, "smtp.gmail.com", "sender@gmail.com", "wrong-pass");

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () ->
                service.sendReportEmail("to@gmail.com", "Quản lý", "Tiêu đề", "Nội dung",
                        new byte[]{1, 2, 3}, "Bao-cao.xlsx"));
        assertEquals(HttpStatus.BAD_GATEWAY, ex.getStatusCode());
        assertTrue(ex.getReason() != null && ex.getReason().contains("App Password"));
    }

    @Test
    void sendReportEmail_validConfig_sendsMimeMessageWithAttachment() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        MimeMessage mimeMessage = new MimeMessage(Session.getInstance(new Properties()));
        when(mailSender.createMimeMessage()).thenReturn(mimeMessage);

        EmailServiceImpl service = createService(mailSender, "smtp.gmail.com", "sender@gmail.com", "abcdefghijklmnop");

        assertDoesNotThrow(() -> service.sendReportEmail(
                "manager@gmail.com", "Thu Hà", "Báo cáo", "Tóm tắt",
                new byte[]{80, 75, 3, 4}, "Bao-cao-Lubaki-2026-12-02.xlsx"));
        verify(mailSender, times(1)).send(mimeMessage);
    }

    @Test
    void staticsController_exportEmail_usesCustomRecipientOrManagerEmail_andLogs() {
        StaticsManagerService staticsService = mock(StaticsManagerService.class);
        EmailService emailService = mock(EmailService.class);
        AccountRepository accountRepo = mock(AccountRepository.class);
        ActivityLogManagerService logService = mock(ActivityLogManagerService.class);

        Account manager = new Account();
        manager.setId(18);
        manager.setUserName("manager1");
        manager.setPassWord("encoded");
        manager.setRole(AccountRole.MANAGER);
        manager.setStatus(AccountStatus.ACTIVE);
        manager.setFirstName("Thu Hà");
        manager.setLastName("Phạm");
        manager.setEmail("manager1@lubaki.vn");
        when(accountRepo.findById(18)).thenReturn(Optional.of(manager));

        StaticsManagerController controller = new StaticsManagerController(
                staticsService, emailService, accountRepo, logService);
        CustomUserDetails principal = new CustomUserDetails(manager);
        MockMultipartFile file = new MockMultipartFile(
                "file", "Bao-cao-Lubaki-2026-12-02.xlsx",
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                new byte[]{80, 75, 3, 4});

        var res = controller.sendReportByEmail("Tháng", "2026-12-02", "custom@gmail.com", "Tổng: 10tr", file, principal);
        assertEquals(HttpStatus.OK, res.getStatusCode());
        assertEquals("custom@gmail.com", res.getBody().get("email"));
        // Tiêu đề dùng nhãn kỳ dễ đọc ("Tháng 12/2026") thay cho ngày thô "2026-12-02"
        verify(emailService).sendReportEmail(eq("custom@gmail.com"), anyString(), contains("Tháng 12/2026"),
                contains("Tổng: 10tr"), any(byte[].class), eq("Bao-cao-Lubaki-2026-12-02.xlsx"));
        verify(logService).record(eq("Gửi báo cáo qua Email"), anyString(), contains("custom@gmail.com"), isNull(), anyString());
    }
}
