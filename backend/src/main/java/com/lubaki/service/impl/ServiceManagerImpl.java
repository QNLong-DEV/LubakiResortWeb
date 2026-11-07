package com.lubaki.service.impl;

import com.lubaki.dto.ServiceDTO;
import com.lubaki.entity.ServiceEntity;
import com.lubaki.repository.ServiceRepository;
import com.lubaki.service.ServiceManagerService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ServiceManagerImpl implements ServiceManagerService {
    private final ServiceRepository serviceRepository;

    @Override
    public ServiceEntity save(ServiceEntity s) {
        if (s.getStatus() == null || s.getStatus().trim().isEmpty()) {
            s.setStatus("ACTIVE");
        }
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
        return serviceRepository.save(existing);
    }

    @Override
    public ServiceDTO getByIdManager(Integer id) {
        return serviceRepository.getByIdManager(id);
    }

}
