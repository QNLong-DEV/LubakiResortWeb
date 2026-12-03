package com.lubaki.amenity.controller;

import com.lubaki.amenity.dto.CustomerServiceResponse;
import com.lubaki.amenity.service.ServiceCatalogService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** API dịch vụ cho khách hàng. */
@RestController
@RequestMapping("/api/services")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
@Tag(name = "03. Services (Khách hàng)", description = "Danh sách dịch vụ bổ sung đang hoạt động")
public class ServiceController {

    private final ServiceCatalogService serviceCatalogService;

    // API #12 - GET /api/services?typeId=1 : dịch vụ đang hoạt động để khách chọn khi đặt phòng
    @GetMapping
    public List<CustomerServiceResponse> getServices(@RequestParam(required = false) Integer typeId) {
        return serviceCatalogService.getActiveServices(typeId);
    }
}
