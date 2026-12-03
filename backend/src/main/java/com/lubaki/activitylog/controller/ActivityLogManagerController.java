package com.lubaki.activitylog.controller;

import com.lubaki.activitylog.dto.ActivityLogsDTO;
import com.lubaki.activitylog.service.ActivityLogManagerService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Chỉ cho phép đọc nhật ký thao tác. Đã bỏ API POST ghi log từ client:
 * log chỉ được backend ghi khi thực hiện thao tác (tài liệu mục 2.3.2).
 */
@RestController
@RequestMapping("/api/manager/activityLogs")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
@Tag(name = "17. Manager - Activity Logs", description = "Tra cứu nhật ký thao tác hệ thống của quản lý")
public class ActivityLogManagerController {
    private final ActivityLogManagerService activityLogManagerService;

    @GetMapping
    public List<ActivityLogsDTO> getAll(){
        return activityLogManagerService.getAll();
    }
    @GetMapping("/createdAt")
    public List<ActivityLogsDTO> getByCreatedAt(){
        return activityLogManagerService.getByCreatedAtDesc();
    }
}
