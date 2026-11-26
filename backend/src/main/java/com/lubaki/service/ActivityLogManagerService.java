package com.lubaki.service;

import com.lubaki.dto.ActivityLogsDTO;
import com.lubaki.entity.ActivityLog;

import java.util.List;

public interface ActivityLogManagerService {
    List<ActivityLogsDTO> getAll();
    ActivityLog save(ActivityLog a);
    List<ActivityLogsDTO> getByCreatedAtDesc();
}
