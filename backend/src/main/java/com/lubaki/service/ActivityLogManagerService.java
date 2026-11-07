package com.lubaki.service;

import com.lubaki.entity.ActivityLog;

import java.util.List;

public interface ActivityLogManagerService {
    List<ActivityLog> getAll();
    ActivityLog save(ActivityLog a);
}
