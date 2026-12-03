package com.lubaki.notification.mail;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lubaki.receipt.ResortInfo;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.thymeleaf.ITemplateEngine;
import org.thymeleaf.context.Context;

import java.util.List;
import java.util.Locale;

/**
 * Soạn email HTML báo cáo thống kê cho quản lý bằng Thymeleaf (templates/mail/report-mail.html).
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ReportMailComposer {

    private final ITemplateEngine templateEngine;
    private final ResortInfo resort;
    private final ObjectMapper objectMapper;

    public String composeHtml(
            String managerName,
            String periodLabel,
            String note,
            String fallbackSummary,
            String reportDataJson,
            String attachmentName) {
        ReportPayload payload = parsePayload(reportDataJson);
        String displayPeriod = (payload != null && notBlank(payload.periodLabel()))
                ? payload.periodLabel()
                : periodLabel;
        String exportDate = payload != null ? payload.exportDate() : null;

        ReportMailView view = new ReportMailView(
                "[" + resort.name() + "] Báo cáo thống kê " + displayPeriod,
                notBlank(managerName) ? managerName.trim() : "Quản lý",
                displayPeriod,
                exportDate,
                notBlank(note) ? note.trim() : null,
                payload,
                payload == null && notBlank(fallbackSummary) ? fallbackSummary.trim() : null,
                notBlank(attachmentName) ? attachmentName.trim() : null,
                resort.frontendUrl() + "/manager/reports",
                resort.name(),
                resort.phone(),
                resort.address()
        );

        Context context = new Context(Locale.forLanguageTag("vi-VN"));
        context.setVariable("r", view);
        return templateEngine.process("mail/report-mail", context);
    }

    private ReportPayload parsePayload(String json) {
        if (!notBlank(json)) {
            return null;
        }
        try {
            return objectMapper.readValue(json, ReportPayload.class);
        } catch (Exception ex) {
            log.warn("[ReportMailComposer] Không đọc được reportData JSON, dùng fallback text: {}", ex.getMessage());
            return null;
        }
    }

    private static boolean notBlank(String value) {
        return value != null && !value.isBlank();
    }

    public record ReportMailView(
            String title,
            String managerName,
            String periodLabel,
            String exportDate,
            String note,
            ReportPayload payload,
            String fallbackSummary,
            String attachmentName,
            String reportUrl,
            String resortName,
            String resortPhone,
            String resortAddress
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record ReportPayload(
            String periodLabel,
            String exportDate,
            String formatLabel,
            String totalRevenue,
            String bookingRevenue,
            String bookingShare,
            String serviceRevenue,
            String serviceShare,
            String penaltyRevenue,
            String penaltyShare,
            List<RoomTypeRow> roomTypes,
            List<RatingRow> ratings,
            List<VoucherRow> vouchers,
            AiInsightBlock aiInsight
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record RoomTypeRow(String name, int count, String revenue, String share) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record RatingRow(String name, String score, int count) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record VoucherRow(String code, String discountPercent, String usage, String revenue, String discounted) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record AiInsightBlock(String summary, List<String> anomalies, List<String> recommendations) {}
}
