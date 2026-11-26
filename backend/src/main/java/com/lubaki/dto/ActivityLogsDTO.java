package com.lubaki.dto;

import java.time.LocalDateTime;

public interface ActivityLogsDTO {
    Integer getId();
    String getAction();
    LocalDateTime getCreatedAt();
    String getDescription();
    String getPerformedBy();
    String getStatus();
    String getTarget();
}
