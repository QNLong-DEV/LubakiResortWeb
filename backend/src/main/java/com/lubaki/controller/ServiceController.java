package com.lubaki.controller;

import com.lubaki.dto.CustomerServiceResponse;
import com.lubaki.service.ServiceCatalogService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** API dịch vụ cho khách hàng. */
@RestController
@RequestMapping("/api/services")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class ServiceController {

    private final ServiceCatalogService serviceCatalogService;

    // API #12 - GET /api/services?typeId=1 : dịch vụ đang hoạt động để khách chọn khi đặt phòng
    @GetMapping
    public List<CustomerServiceResponse> getServices(@RequestParam(required = false) Integer typeId) {
        return serviceCatalogService.getActiveServices(typeId);
    }
}
