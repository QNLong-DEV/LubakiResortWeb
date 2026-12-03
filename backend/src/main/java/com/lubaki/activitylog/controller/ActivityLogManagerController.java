package com.lubaki.activitylog.controller;

import com.lubaki.activitylog.dto.ActivityLogsDTO;
import com.lubaki.activitylog.service.ActivityLogManagerService;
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
