package com.lubaki.ai.dto;

import java.util.List;

/**
 * Kết quả AI nhận xét báo cáo thống kê cho quản lý (3 phần: nhận định, bất thường, đề xuất).
 */
public record AiReportInsightResponse(
        String summary,
        List<String> anomalies,
        List<String> recommendations
) {
}
