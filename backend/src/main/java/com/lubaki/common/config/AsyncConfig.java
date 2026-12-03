package com.lubaki.common.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;

/**
 * Bật @Async: gửi email kèm phiếu PDF chạy trên luồng riêng (BookingMailListener),
 * dùng bộ thread pool mặc định của Spring Boot (applicationTaskExecutor).
 */
@Configuration
@EnableAsync
public class AsyncConfig {
}
