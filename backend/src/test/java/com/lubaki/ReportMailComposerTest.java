package com.lubaki;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.lubaki.notification.mail.ReportMailComposer;
import com.lubaki.receipt.ResortInfo;
import com.lubaki.notification.service.impl.EmailServiceImpl;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.util.ReflectionTestUtils;
import org.thymeleaf.spring6.SpringTemplateEngine;
import org.thymeleaf.templatemode.TemplateMode;
import org.thymeleaf.templateresolver.ClassLoaderTemplateResolver;

import java.util.Properties;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ReportMailComposerTest {

    private ReportMailComposer composer;

    @BeforeEach
    void setUp() {
        ClassLoaderTemplateResolver resolver = new ClassLoaderTemplateResolver();
        resolver.setPrefix("templates/");
        resolver.setSuffix(".html");
        resolver.setTemplateMode(TemplateMode.HTML);
        resolver.setCharacterEncoding("UTF-8");

        SpringTemplateEngine engine = new SpringTemplateEngine();
        engine.setTemplateResolver(resolver);

        ResortInfo resort = new ResortInfo(
                "Lubaki Resort",
                "CÔNG TY TNHH LUBAKI RESORT",
                "0109 999 999",
                "Bãi Dài, Phú Quốc",
                "0297 555 0199",
                "http://localhost:5173"
        );
        composer = new ReportMailComposer(engine, resort, new ObjectMapper());
    }

    @Test
    void composeHtml_rendersStructuredTablesNoteAndAiInsight() {
        String json = """
                {
                  "periodLabel": "Tháng 12/2026",
                  "exportDate": "03/12/2026",
                  "formatLabel": "Excel (.xlsx)",
                  "totalRevenue": "20.736.000 ₫",
                  "bookingRevenue": "20.736.000 ₫",
                  "bookingShare": "100.0%",
                  "serviceRevenue": "0 ₫",
                  "serviceShare": "0.0%",
                  "penaltyRevenue": "0 ₫",
                  "penaltyShare": "0.0%",
                  "roomTypes": [
                    { "name": "Deluxe Ocean", "count": 4, "revenue": "20.736.000 ₫", "share": "100.0%" }
                  ],
                  "ratings": [
                    { "name": "Deluxe Ocean", "score": "4.8 / 5", "count": 3 }
                  ],
                  "vouchers": [
                    { "code": "LUBAKI10", "discountPercent": "10%", "usage": "2 / 50", "revenue": "10.000.000 ₫", "discounted": "1.000.000 ₫" }
                  ],
                  "aiInsight": {
                    "summary": "Doanh thu ổn định trong tháng 12.",
                    "anomalies": ["Phụ thu dịch vụ thấp."],
                    "recommendations": ["Đẩy mạnh gói spa."]
                  }
                }
                """;

        String html = composer.composeHtml(
                "Thu Hà Phạm",
                "Tháng 12/2026",
                "Gửi Ban Giám đốc xem xét.",
                "fallback",
                json,
                "Bao-cao-Lubaki-2026-12-03.xlsx"
        );

        assertTrue(html.contains("LUBAKI RESORT"));
        assertTrue(html.contains("Thu Hà Phạm"));
        assertTrue(html.contains("Gửi Ban Giám đốc xem xét."));
        assertTrue(html.contains("20.736.000 ₫"));
        assertTrue(html.contains("Deluxe Ocean"));
        assertTrue(html.contains("LUBAKI10"));
        assertTrue(html.contains("Doanh thu ổn định trong tháng 12."));
        assertTrue(html.contains("Bao-cao-Lubaki-2026-12-03.xlsx"));
        assertFalse(html.contains("fallback"));
    }

    @Test
    void composeHtml_fallsBackToSummaryWhenReportDataMissing() {
        String html = composer.composeHtml(
                "Quản lý",
                "Tháng 12/2026",
                null,
                "1. TỔNG HỢP DOANH THU\n- TỔNG: 20.736.000 ₫",
                null,
                "Bao-cao-Lubaki-2026-12-03.pdf"
        );

        assertTrue(html.contains("1. TỔNG HỢP DOANH THU"));
        assertTrue(html.contains("20.736.000 ₫"));
        assertTrue(html.contains("Bao-cao-Lubaki-2026-12-03.pdf"));
    }

    @Test
    @SuppressWarnings("unchecked")
    void sendReportEmail_acceptsHtmlBodyAndPdfAttachment() throws Exception {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        MimeMessage mimeMessage = new MimeMessage(Session.getInstance(new Properties()));
        when(mailSender.createMimeMessage()).thenReturn(mimeMessage);

        ObjectProvider<JavaMailSender> provider = mock(ObjectProvider.class);
        when(provider.getIfAvailable()).thenReturn(mailSender);
        EmailServiceImpl service = new EmailServiceImpl(provider);
        ReflectionTestUtils.setField(service, "mailHost", "smtp.gmail.com");
        ReflectionTestUtils.setField(service, "fromAddress", "sender@gmail.com");
        ReflectionTestUtils.setField(service, "mailPassword", "app-password");

        String html = composer.composeHtml("Thu Hà", "Tháng 12/2026", null, "Tóm tắt", null, "Bao-cao.pdf");
        assertDoesNotThrow(() -> service.sendReportEmail(
                "manager@gmail.com",
                "Thu Hà",
                "[Lubaki Resort] Báo cáo",
                html,
                new byte[]{37, 80, 68, 70},
                "Bao-cao.pdf"
        ));
        verify(mailSender, times(1)).send(mimeMessage);
    }
}
