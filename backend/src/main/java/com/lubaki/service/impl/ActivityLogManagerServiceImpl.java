package com.lubaki.service.impl;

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
    public List<ActivityLog> getAll() {
        return activityLogRepository.findAll();
    }

    @Override
    public ActivityLog save(ActivityLog a) {
        return activityLogRepository.save(a);
    }
}
