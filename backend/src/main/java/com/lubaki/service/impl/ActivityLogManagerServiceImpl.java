package com.lubaki.service.impl;

import com.lubaki.dto.ActivityLogsDTO;
import com.lubaki.entity.ActivityLog;
import com.lubaki.repository.ActivityLogRepository;
import com.lubaki.service.ActivityLogManagerService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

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
    public ActivityLog save(ActivityLog a) {
        return activityLogRepository.save(a);
    }

    @Override
    public List<ActivityLogsDTO> getByCreatedAtDesc() {
        return activityLogRepository.getByCreatedAtDesc();
    }
}
