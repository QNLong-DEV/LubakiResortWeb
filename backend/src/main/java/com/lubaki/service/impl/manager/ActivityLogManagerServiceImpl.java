package com.lubaki.service.impl.manager;

import com.lubaki.dto.ActivityLogsDTO;
import com.lubaki.entity.ActivityLog;
import com.lubaki.enums.ActivityLogStatus;
import com.lubaki.repository.ActivityLogRepository;
import com.lubaki.service.manager.ActivityLogManagerService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ActivityLogManagerServiceImpl implements ActivityLogManagerService {
    private final ActivityLogRepository activityLogRepository;

    @Override
    public List<ActivityLogsDTO> getAll() {
        return activityLogRepository.getAll();
    }

    @Override
    public ActivityLog record(String action, String target, String description, String beforeData, String afterData) {
        ActivityLog log = new ActivityLog();
        log.setAction(action);
        log.setTarget(target);
        log.setDescription(description);
        log.setBeforeData(beforeData);
        log.setAfterData(afterData);
        // Chưa có phiên đăng nhập phía server nên chưa biết ID người thực hiện (hạng mục K1)
        log.setPerformedBy("Quản lý");
        log.setPerformerId(null);
        log.setStatus(ActivityLogStatus.SUCCESS);
        log.setCreatedAt(LocalDateTime.now());
        return activityLogRepository.save(log);
    }

    @Override
    public List<ActivityLogsDTO> getByCreatedAtDesc() {
        return activityLogRepository.getByCreatedAtDesc();
    }
}
