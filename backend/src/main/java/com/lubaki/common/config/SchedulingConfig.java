package com.lubaki.common.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;

/** Bật @Scheduled cho các tác vụ chạy nền (BookingExpiryJob: tự hết hạn đơn sau 15 phút). */
@Configuration
@EnableScheduling
public class SchedulingConfig {
}
