package com.lubaki.activitylog.service;

import com.lubaki.activitylog.dto.ActivityLogsDTO;
import com.lubaki.activitylog.entity.ActivityLog;

import java.util.List;

public interface ActivityLogManagerService {
    List<ActivityLogsDTO> getAll();

    List<ActivityLogsDTO> getByCreatedAtDesc();

    /**
     * Ghi một dòng nhật ký thao tác của nhân viên quản lý.
     * @param beforeData dữ liệu trước khi thay đổi (null khi thêm mới)
     * @param afterData  dữ liệu sau khi thay đổi
     */
    ActivityLog record(String action, String target, String description, String beforeData, String afterData);
}
