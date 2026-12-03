package com.lubaki.activitylog.service.impl;

import com.lubaki.activitylog.dto.ActivityLogsDTO;
import com.lubaki.account.entity.Account;
import com.lubaki.activitylog.entity.ActivityLog;
import com.lubaki.activitylog.enums.ActivityLogStatus;
import com.lubaki.activitylog.repository.ActivityLogRepository;
import com.lubaki.common.security.CustomUserDetails;
import com.lubaki.activitylog.service.ActivityLogManagerService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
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

        // Lấy thông tin quản lý đang đăng nhập từ phiên JWT (BM-09)
        CustomUserDetails currentUser = getCurrentUser();
        if (currentUser != null) {
            log.setPerformerId(currentUser.getAccountId());
            log.setPerformedBy(formatDisplayName(currentUser));
        } else {
            log.setPerformerId(null);
            log.setPerformedBy("Quản lý");
        }

        log.setStatus(ActivityLogStatus.SUCCESS);
        log.setCreatedAt(LocalDateTime.now());
        return activityLogRepository.save(log);
    }

    private CustomUserDetails getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof CustomUserDetails user) {
            return user;
        }
        return null;
    }

    private String formatDisplayName(CustomUserDetails user) {
        Account account = user.getAccount();
        if (account != null) {
            String fullName = String.join(" ",
                    account.getLastName() != null ? account.getLastName().trim() : "",
                    account.getFirstName() != null ? account.getFirstName().trim() : "").trim();
            if (!fullName.isEmpty()) {
                return fullName;
            }
        }
        return user.getUsername() != null ? user.getUsername() : "Quản lý";
    }

    @Override
    public List<ActivityLogsDTO> getByCreatedAtDesc() {
        return activityLogRepository.getByCreatedAtDesc();
    }
}
