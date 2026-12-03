package com.lubaki.service.impl;

import com.lubaki.dto.CustomerServiceResponse;
import com.lubaki.entity.ServiceEntity;
import com.lubaki.enums.ServiceStatus;
import com.lubaki.repository.ServiceRepository;
import com.lubaki.service.ServiceCatalogService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ServiceCatalogServiceImpl implements ServiceCatalogService {

    private final ServiceRepository serviceRepository;

    @Override
    public List<CustomerServiceResponse> getActiveServices(Integer typeId) {
        // Khách chỉ thấy dịch vụ ACTIVE; dịch vụ OUT_OF_SERVICE / INACTIVE bị ẩn
        return serviceRepository.findByStatusOrderByServiceType_IdAscServiceNameAsc(ServiceStatus.ACTIVE).stream()
                .filter(service -> typeId == null || service.getServiceType().getId().equals(typeId))
                .map(ServiceCatalogServiceImpl::toResponse)
                .toList();
    }

    private static CustomerServiceResponse toResponse(ServiceEntity service) {
        return new CustomerServiceResponse(
                service.getId(),
                service.getServiceName(),
                service.getServiceDescription(),
                service.getImgUrl(),
                service.getServicePrice(),
                service.getServiceType().getId(),
                service.getServiceType().getServiceTypeName()
        );
    }
}
