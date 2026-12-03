package com.lubaki.controller.manager;

import com.lubaki.dto.ServiceDTO;
import com.lubaki.entity.ServiceEntity;
import com.lubaki.entity.TypeOfService;
import com.lubaki.service.manager.ServiceManagerService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/manager/services")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class ServiceManagerController {
    private final ServiceManagerService serviceManagerService;
    @GetMapping("/list")
    public List<ServiceEntity> getALl(){
        return serviceManagerService.getAll();
    }

    @GetMapping
    public List<ServiceDTO> getAll(){
        return serviceManagerService.getAllServiceManager();
    }

    @GetMapping("/types")
    public List<TypeOfService> getTypes() {
        return serviceManagerService.getServiceTypes();
    }

    @GetMapping("/{id}")
    public ServiceDTO getByIdManager(@PathVariable("id")Integer id){
        return serviceManagerService.getByIdManager(id);
    }

    @PutMapping("/{id}")
    public ServiceEntity update(@PathVariable("id")Integer id,@RequestBody ServiceEntity s){
        return serviceManagerService.update(id,s);
    }
    @PostMapping
    public ServiceEntity save(@RequestBody ServiceEntity s ){
        return serviceManagerService.save(s);
    }

    @PutMapping("/{id}/inactive")
    public boolean updateInActiveStatus(@PathVariable("id")Integer id){
        return serviceManagerService.updateInActiveStatus(id);
    }
}
