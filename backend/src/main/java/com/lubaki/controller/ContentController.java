package com.lubaki.controller;

import com.lubaki.entity.PromotionalProgramImage;
import com.lubaki.entity.Zone;
import com.lubaki.entity.ZoneAmenity;
import com.lubaki.entity.ZoneImg;
import com.lubaki.enums.ZoneStatus;
import com.lubaki.repository.PromotionalProgramImageRepository;
import com.lubaki.repository.ZoneAmenityRepository;
import com.lubaki.repository.ZoneImgRepository;
import com.lubaki.repository.ZoneRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * API công khai cho trang chủ khách hàng: lấy danh sách phân khu và banner khuyến mãi.
 */
@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class ContentController {

    private final ZoneRepository zoneRepository;
    private final ZoneImgRepository zoneImgRepository;
    private final ZoneAmenityRepository zoneAmenityRepository;
    private final PromotionalProgramImageRepository bannerRepository;

    @GetMapping("/zones")
    public List<Map<String, Object>> getActiveZones() {
        return zoneRepository.findAllByOrderByIdAsc().stream()
                .filter(z -> z.getStatus() == ZoneStatus.ACTIVE)
                .map(this::toZoneMap)
                .toList();
    }

    @GetMapping("/zones/{id}")
    public Map<String, Object> getZoneDetail(@PathVariable("id") Integer id) {
        Zone zone = zoneRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy phân khu #" + id));
        return toZoneMap(zone);
    }

    @GetMapping("/banners")
    public List<Map<String, Object>> getBanners() {
        return bannerRepository.findAllByOrderByIdDesc().stream()
                .map(this::toBannerMap)
                .toList();
    }

    private Map<String, Object> toZoneMap(Zone z) {
        List<String> images = zoneImgRepository.findByZone_IdOrderByIdAsc(z.getId()).stream()
                .map(ZoneImg::getImgUrl)
                .toList();
        List<String> amenities = zoneAmenityRepository.findByZone_IdOrderByIdAsc(z.getId()).stream()
                .map(ZoneAmenity::getAmenityName)
                .toList();

        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", z.getId());
        map.put("zoneName", z.getZoneName());
        map.put("zoneDescription", z.getZoneDescription());
        map.put("status", z.getStatus().name());
        map.put("badge", z.getBadge());
        map.put("subtitle", z.getSubtitle());
        map.put("serviceHours", z.getServiceHours());
        map.put("capacityInfo", z.getCapacityInfo());
        map.put("galleryCaption", z.getGalleryCaption());
        map.put("images", images);
        map.put("amenities", amenities);
        return map;
    }

    private Map<String, Object> toBannerMap(PromotionalProgramImage b) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", b.getId());
        map.put("imgUrl", b.getImgUrl());
        if (b.getVoucher() != null) {
            map.put("voucherId", b.getVoucher().getId());
            map.put("voucherCode", b.getVoucher().getVoucherCode());
            map.put("discountPercent", b.getVoucher().getDiscountPercent());
            map.put("voucherStatus", b.getVoucher().getStatus().name());
        }
        return map;
    }
}
