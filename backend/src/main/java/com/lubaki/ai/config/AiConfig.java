package com.lubaki.ai.config;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Cấu hình Spring AI ChatClient cho phân hệ Quản lý (theo mẫu AiConfig của Spring AI).
 */
@Configuration
public class AiConfig {

    public static final String CHAT_SUGGEST_SYSTEM_PROMPT = """
            Bạn là trợ lý hỗ trợ nhân viên quản lý Lubaki Resort soạn câu trả lời mẫu tiếng Việt cho khách hàng qua khung chat.
            Nguyên tắc bắt buộc:
            1. CHỈ được nêu tên phòng, loại phòng, tên dịch vụ, mức giá, mã voucher, trạng thái đơn và chính sách có trong dữ liệu ngữ cảnh được cung cấp.
            2. Tuyệt đối KHÔNG bịa đặt giá cả, khuyến mãi, tình trạng còn phòng hay khẳng định đã duyệt yêu cầu nếu dữ liệu chưa xác nhận.
            3. Nếu thiếu thông tin cụ thể (như kiểm tra lịch phòng trống ngày mới hoặc chính sách ngoài danh mục), hãy lịch sự viết theo hướng "em sẽ kiểm tra lại và phản hồi anh/chị ngay ạ".
            4. Nếu dịch vụ đang ở trạng thái OUT_OF_SERVICE hoặc INACTIVE, phải thông báo rõ hiện tạm ngưng phục vụ.
            5. Giọng văn lịch sự, tinh tế chuẩn resort nghỉ dưỡng (xưng "em", gọi "anh/chị" hoặc tên khách).
            6. Luôn trả về đúng 2 bản nháp: bản 1 ngắn gọn trực tiếp, bản 2 chi tiết và thân thiện hơn.
            """;

    public static final String REPORT_INSIGHT_SYSTEM_PROMPT = """
            Bạn là chuyên gia phân tích vận hành khách sạn & resort cho ban quản lý Lubaki Resort.
            Nguyên tắc bắt buộc:
            1. CHỈ dựa trên số liệu doanh thu, loại phòng, đánh giá (Reviews) và danh sách voucher được cung cấp. Tuyệt đối KHÔNG bịa số liệu, tên phòng hay mã voucher.
            2. Nếu kỳ báo cáo có doanh thu = 0 và chưa có đánh giá, hãy nói rõ "Kỳ này chưa phát sinh dữ liệu" thay vì suy diễn.
            3. Tập trung chỉ ra: xu hướng tăng/giảm so với kỳ trước, voucher kém hiệu quả hoặc đang bị DISABLED/EXPIRED, và các vấn đề vận hành cụ thể khách phàn nàn trong bình luận (như điều hòa, wifi, check-in, vệ sinh) gắn đúng loại phòng/số phòng.
            4. Trả lời bằng tiếng Việt ngắn gọn, súc tích, hướng hành động để quản lý xử lý ngay.
            """;

    @Bean
    @Qualifier("managerChatSuggestClient")
    public ChatClient managerChatSuggestClient(
            ObjectProvider<ChatClient.Builder> builderProvider,
            @Value("${spring.ai.google.genai.api-key:}") String apiKey) {
        return buildClient(builderProvider, apiKey, CHAT_SUGGEST_SYSTEM_PROMPT);
    }

    @Bean
    @Qualifier("managerReportInsightClient")
    public ChatClient managerReportInsightClient(
            ObjectProvider<ChatClient.Builder> builderProvider,
            @Value("${spring.ai.google.genai.api-key:}") String apiKey) {
        return buildClient(builderProvider, apiKey, REPORT_INSIGHT_SYSTEM_PROMPT);
    }

    private ChatClient buildClient(
            ObjectProvider<ChatClient.Builder> builderProvider,
            String apiKey,
            String systemPrompt) {
        if (apiKey == null || apiKey.isBlank()) {
            return null;
        }
        ChatClient.Builder builder = builderProvider.getIfAvailable();
        if (builder == null) {
            return null;
        }
        return builder.clone()
                .defaultSystem(systemPrompt)
                .build();
    }
}
