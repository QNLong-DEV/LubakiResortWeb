package com.lubaki.service.service;

import com.lubaki.service.dto.ServiceDTO;
import com.lubaki.service.entity.ServiceEntity;
import com.lubaki.service.entity.TypeOfService;

import java.util.List;

public interface ServiceManagerService {
    ServiceEntity save(ServiceEntity s);
    List<ServiceEntity> getAll();
    List<ServiceDTO> getAllServiceManager();
    List<TypeOfService> getServiceTypes();
    ServiceEntity update(Integer id,ServiceEntity s);
    ServiceDTO getByIdManager(Integer id);
    boolean updateInActiveStatus(Integer id);
}
