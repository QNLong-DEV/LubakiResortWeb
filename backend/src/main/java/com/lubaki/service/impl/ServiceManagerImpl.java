package com.lubaki.service.impl;

import com.lubaki.enums.ActivityLogStatus;
import com.lubaki.enums.ServiceStatus;
import com.lubaki.dto.ServiceDTO;
import com.lubaki.entity.ActivityLog;
import com.lubaki.entity.ServiceEntity;
import com.lubaki.repository.ServiceRepository;
import com.lubaki.service.ActivityLogManagerService;
import com.lubaki.service.ServiceManagerService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ServiceManagerImpl implements ServiceManagerService {
    private final ServiceRepository serviceRepository;
    private final ActivityLogManagerService activityLogManagerService;
    @Override
    public ServiceEntity save(ServiceEntity s) {
        if (s.getStatus() == null) {
            s.setStatus(ServiceStatus.ACTIVE);
        }
        String actionName = actionNameOf(s.getStatus());
        ActivityLog log = new ActivityLog();
        log.setAction(actionName);
        log.setTarget("Dich vu #" + s.getId());
        log.setDescription("Chuyển trạng thái sang " +s.getStatus());
        log.setPerformedBy("Quản lý");
        log.setStatus(ActivityLogStatus.SUCCESS);
        log.setCreatedAt(LocalDateTime.now());
        activityLogManagerService.save(log);
        return serviceRepository.save(s);
    }

    @Override
    public List<ServiceEntity> getAll() {
        return serviceRepository.findAll();
    }

    @Override
    public List<ServiceDTO> getAllServiceManager() {
        return serviceRepository.getAllServiceManager();
    }

    @Override
    public ServiceEntity update(Integer id, ServiceEntity s) {
        ServiceEntity existing = serviceRepository.findById(id).orElse(null);
        if (existing == null) {
            return null;
        }
        if (s.getServiceName() != null) {
            existing.setServiceName(s.getServiceName());
        }
        if (s.getServicePrice() != null) {
            existing.setServicePrice(s.getServicePrice());
        }
        if (s.getServiceDescription() != null) {
            existing.setServiceDescription(s.getServiceDescription());
        }
        if (s.getStatus() != null) {
            existing.setStatus(s.getStatus());
        }
        if (s.getServiceType() != null) {
            existing.setServiceType(s.getServiceType());
        }
        String actionName = actionNameOf(existing.getStatus());
        ActivityLog log = new ActivityLog();
        log.setAction(actionName);
        log.setTarget("Dich vu #" + existing.getId());
        log.setDescription("Chuyển trạng thái sang " + existing.getStatus());
        log.setPerformedBy("Quản lý");
        log.setStatus(ActivityLogStatus.SUCCESS);
        log.setCreatedAt(LocalDateTime.now());
        activityLogManagerService.save(log);
        return serviceRepository.save(existing);
    }

    @Override
    public ServiceDTO getByIdManager(Integer id) {
        return serviceRepository.getByIdManager(id);
    }

    private static String actionNameOf(ServiceStatus status) {
        return switch (status) {
            case ACTIVE -> "Dịch vụ sẵn sàng";
            case OUT_OF_SERVICE -> "Dịch vụ ngừng phục vụ";
            case INACTIVE -> "Dịch vụ không sẵn sàng";
        };
    }
}
