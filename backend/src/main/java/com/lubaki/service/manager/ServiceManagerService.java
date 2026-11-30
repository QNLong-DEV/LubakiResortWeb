package com.lubaki.service.manager;

import com.lubaki.dto.ServiceDTO;
import com.lubaki.entity.ServiceEntity;

import java.util.List;

public interface ServiceManagerService {
    ServiceEntity save(ServiceEntity s);
    List<ServiceEntity> getAll();
    List<ServiceDTO> getAllServiceManager();
    ServiceEntity update(Integer id,ServiceEntity s);
    ServiceDTO getByIdManager(Integer id);
    boolean updateInActiveStatus(Integer id);
}
