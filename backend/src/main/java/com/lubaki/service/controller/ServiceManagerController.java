package com.lubaki.service.controller;

import com.lubaki.service.dto.ServiceDTO;
import com.lubaki.service.entity.ServiceEntity;
import com.lubaki.service.entity.TypeOfService;
import com.lubaki.service.service.ServiceManagerService;
import com.lubaki.common.util.ImageUploadHelper;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/manager/services")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
@Tag(name = "14. Manager - Services", description = "Quản lý dịch vụ bổ sung và nhóm dịch vụ")
public class ServiceManagerController {
    private final ServiceManagerService serviceManagerService;

    @Value("${app.upload-dir:uploads}")
    private String uploadDir;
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

    /** Tải file ảnh dịch vụ (JPG, PNG, WEBP <= 2MB), trả về /uploads/services/... */
    @PostMapping(value = "/upload-image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, String>> uploadServiceImage(@RequestParam("file") MultipartFile file) {
        String imgUrl = ImageUploadHelper.saveImage(uploadDir, "services", "service", file);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("imgUrl", imgUrl));
    }
}
