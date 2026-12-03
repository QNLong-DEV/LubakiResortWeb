package com.lubaki.ai.service;

import com.google.genai.errors.ClientException;
import org.slf4j.Logger;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.text.NumberFormat;
import java.util.Locale;

/**
 * Tiện ích dùng chung trong package com.lubaki.ai.
 */
final class AiHelper {

    private AiHelper() {
    }

    static String fmtMoney(Object val) {
        if (val == null) return "0đ";
        if (val instanceof Number n) {
            return NumberFormat.getNumberInstance(Locale.forLanguageTag("vi-VN"))
                    .format(Math.round(n.doubleValue())) + "đ";
        }
        return val + "đ";
    }

    static ResponseStatusException translateException(Exception ex, Logger log, String context) {
        if (ex instanceof ResponseStatusException rse) {
            return rse;
        }
        ClientException clientEx = findClientException(ex);
        if (clientEx != null) {
            if (clientEx.code() == 429) {
                return new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                        "Hạn mức Gemini API tạm thời đã hết, vui lòng thử lại sau.");
            }
            log.error("Gemini ClientException ({}) [{}]: {}", clientEx.code(), context, clientEx.getMessage());
            return new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "Lỗi Gemini API (" + clientEx.code() + "): " + clientEx.getMessage());
        }
        log.error("Failed AI call [{}]", context, ex);
        return new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Không thể tạo phản hồi AI lúc này.");
    }

    private static ClientException findClientException(Throwable ex) {
        for (Throwable cur = ex; cur != null; cur = cur.getCause()) {
            if (cur instanceof ClientException ce) return ce;
        }
        return null;
    }
}
