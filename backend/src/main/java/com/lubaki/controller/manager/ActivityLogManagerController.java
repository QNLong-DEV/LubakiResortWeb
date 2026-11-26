package com.lubaki.controller.manager;

import com.lubaki.dto.ActivityLogsDTO;
import com.lubaki.entity.ActivityLog;
import com.lubaki.service.ActivityLogManagerService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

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
    @PostMapping
    public ActivityLog save(@RequestBody ActivityLog a){
        return activityLogManagerService.save(a);
    }

    @GetMapping("/createdAt")
    List<ActivityLogsDTO> getByCreatedAt(){
        return activityLogManagerService.getByCreatedAtDesc();
    }
}
