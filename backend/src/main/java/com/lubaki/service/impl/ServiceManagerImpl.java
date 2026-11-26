package com.lubaki.service.impl;

import com.lubaki.enums.ServiceStatus;
import com.lubaki.dto.ServiceDTO;
import com.lubaki.entity.ServiceEntity;
import com.lubaki.repository.ServiceRepository;
import com.lubaki.service.ActivityLogManagerService;
import com.lubaki.service.ServiceManagerService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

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
        // Lưu trước để nhật ký thao tác có đúng ID dịch vụ vừa tạo
        ServiceEntity saved = serviceRepository.save(s);
        activityLogManagerService.record(actionNameOf(saved.getStatus()), "Dịch vụ #" + saved.getId(),
                "Thêm dịch vụ mới", null, describe(saved));
        return saved;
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
        String beforeData = describe(existing);   // dữ liệu trước khi thay đổi, cho nhật ký thao tác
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
        ServiceEntity updated = serviceRepository.save(existing);
        activityLogManagerService.record(actionNameOf(updated.getStatus()), "Dịch vụ #" + updated.getId(),
                "Cập nhật dịch vụ", beforeData, describe(updated));
        return updated;
    }

    @Override
    public ServiceDTO getByIdManager(Integer id) {
        return serviceRepository.getByIdManager(id);
    }

    // Ảnh chụp các trường chính của dịch vụ, dùng cho dữ liệu trước / sau trong nhật ký thao tác
    private static String describe(ServiceEntity service) {
        return String.format("serviceName=%s, servicePrice=%s, status=%s, serviceTypeId=%s",
                service.getServiceName(), service.getServicePrice(), service.getStatus(),
                service.getServiceType() != null ? service.getServiceType().getId() : null);
    }

    private static String actionNameOf(ServiceStatus status) {
        return switch (status) {
            case ACTIVE -> "Dịch vụ sẵn sàng";
            case OUT_OF_SERVICE -> "Dịch vụ ngừng phục vụ";
            case INACTIVE -> "Dịch vụ không sẵn sàng";
        };
    }
}
