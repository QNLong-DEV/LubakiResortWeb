package com.lubaki.ai.dto;

import java.util.List;

/**
 * Kết quả AI gợi ý trả lời cho hội thoại quản lý - khách hàng.
 */
public record AiChatSuggestResponse(
        String summary,
        String intent,
        String urgency,
        List<DraftOption> drafts
) {
    public record DraftOption(String label, String content) {
    }
}
