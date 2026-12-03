package com.lubaki.activitylog.dto;

import java.time.LocalDateTime;

// Dùng record thay cho interface projection để tránh đụng TargetAware.getTarget() của Spring Data khi serialize JSON
public record ActivityLogsDTO(
        Integer id,
        String action,
        LocalDateTime createdAt,
        String description,
        String performedBy,
        String status,
        String target,
        String beforeData,
        String afterData
) {
}
