package com.lubaki.ai.config;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.env.EnvironmentPostProcessor;
import org.springframework.core.Ordered;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;

import java.util.Map;

/**
 * Tự động tắt auto-config Google GenAI khi chưa cấu hình GEMINI_API_KEY
 * để ứng dụng và toàn bộ test vẫn khởi động bình thường.
 */
public class AiEnvironmentPostProcessor implements EnvironmentPostProcessor, Ordered {

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
        String explicitMode = environment.getProperty("spring.ai.model.chat");
        if (explicitMode != null && !explicitMode.isBlank()) {
            return;
        }
        String apiKey = environment.getProperty("spring.ai.google.genai.api-key");
        if (apiKey == null || apiKey.isBlank()) {
            environment.getPropertySources().addLast(
                    new MapPropertySource("lubakiAiFallback", Map.of("spring.ai.model.chat", "none"))
            );
        }
    }

    @Override
    public int getOrder() {
        return Ordered.LOWEST_PRECEDENCE;
    }
}
