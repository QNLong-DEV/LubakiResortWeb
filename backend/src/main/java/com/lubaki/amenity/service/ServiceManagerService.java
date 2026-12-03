package com.lubaki.amenity.service;

import com.lubaki.amenity.dto.ServiceDTO;
import com.lubaki.amenity.entity.ServiceEntity;
import com.lubaki.amenity.entity.TypeOfService;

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
