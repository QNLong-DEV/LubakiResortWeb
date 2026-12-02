package com.lubaki.controller.manager;

import com.lubaki.entity.PromotionalProgramImage;
import com.lubaki.entity.Voucher;
import com.lubaki.entity.Zone;
import com.lubaki.entity.ZoneAmenity;
import com.lubaki.entity.ZoneImg;
import com.lubaki.enums.ZoneStatus;
import com.lubaki.repository.PromotionalProgramImageRepository;
import com.lubaki.repository.VoucherRepository;
import com.lubaki.repository.ZoneAmenityRepository;
import com.lubaki.repository.ZoneImgRepository;
import com.lubaki.repository.ZoneRepository;
import com.lubaki.service.manager.ActivityLogManagerService;
import com.lubaki.util.ImageUploadHelper;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Quản lý nội dung trang chủ: Banner khuyến mãi (PromotionalProgramImages) và Phân khu (Zones).
 */
@RestController
@RequestMapping("/api/manager/content")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class ContentManagerController {

    private final ZoneRepository zoneRepository;
    private final ZoneImgRepository zoneImgRepository;
    private final ZoneAmenityRepository zoneAmenityRepository;
    private final PromotionalProgramImageRepository bannerRepository;
    private final VoucherRepository voucherRepository;
    private final ActivityLogManagerService activityLogManagerService;

    @Value("${app.upload-dir:uploads}")
    private String uploadDir;

    // ====================== PHÂN KHU (ZONES) ======================

    @GetMapping("/zones")
    public List<Map<String, Object>> getAllZones() {
        return zoneRepository.findAllByOrderByIdAsc().stream()
                .map(this::toZoneDetail)
                .toList();
    }

    @PutMapping("/zones/{id}")
    @Transactional
    public Map<String, Object> updateZone(@PathVariable("id") Integer id, @RequestBody Map<String, Object> body) {
        Zone zone = zoneRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy phân khu #" + id));

        String beforeData = "zoneName=" + zone.getZoneName() + ", status=" + zone.getStatus();
        if (body.get("zoneName") != null && !body.get("zoneName").toString().isBlank()) {
            zone.setZoneName(body.get("zoneName").toString().trim());
        }
        zone.setZoneDescription(strOrNull(body.get("zoneDescription")));
        zone.setBadge(strOrNull(body.get("badge")));
        zone.setSubtitle(strOrNull(body.get("subtitle")));
        zone.setServiceHours(strOrNull(body.get("serviceHours")));
        zone.setCapacityInfo(strOrNull(body.get("capacityInfo")));
        zone.setGalleryCaption(strOrNull(body.get("galleryCaption")));
        if (body.get("status") != null) {
            try {
                zone.setStatus(ZoneStatus.valueOf(body.get("status").toString().toUpperCase()));
            } catch (IllegalArgumentException ex) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Trạng thái phân khu không hợp lệ.");
            }
        }

        Zone saved = zoneRepository.save(zone);
        activityLogManagerService.record("Cập nhật phân khu", "Phân khu #" + id,
                "Cập nhật thông tin " + saved.getZoneName(), beforeData,
                "zoneName=" + saved.getZoneName() + ", status=" + saved.getStatus());
        return toZoneDetail(saved);
    }

    @PostMapping(value = "/zones/upload-image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, String>> uploadZoneImage(@RequestParam("file") MultipartFile file) {
        String imgUrl = ImageUploadHelper.saveImage(uploadDir, "zones", "zone", file);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("imgUrl", imgUrl));
    }

    @PostMapping("/zones/{id}/images")
    @Transactional
    public ResponseEntity<Map<String, Object>> addZoneImage(
            @PathVariable("id") Integer id,
            @RequestBody Map<String, String> body) {
        String imgUrl = body.get("imgUrl");
        if (imgUrl == null || imgUrl.trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Đường dẫn ảnh không được để trống.");
        }
        Zone zone = zoneRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy phân khu #" + id));
        ZoneImg img = new ZoneImg();
        img.setZone(zone);
        img.setImgUrl(imgUrl.trim());
        ZoneImg saved = zoneImgRepository.save(img);
        activityLogManagerService.record("Thêm ảnh phân khu", "Phân khu #" + id,
                zone.getZoneName(), null, "imageId=" + saved.getId() + ", url=" + saved.getImgUrl());
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("id", saved.getId(), "imgUrl", saved.getImgUrl()));
    }

    @DeleteMapping("/zones/{id}/images/{imageId}")
    @Transactional
    public ResponseEntity<Map<String, String>> deleteZoneImage(
            @PathVariable("id") Integer id,
            @PathVariable("imageId") Integer imageId) {
        ZoneImg img = zoneImgRepository.findById(imageId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy ảnh #" + imageId));
        if (img.getZone() == null || !img.getZone().getId().equals(id)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ảnh không thuộc phân khu #" + id);
        }
        zoneImgRepository.delete(img);
        activityLogManagerService.record("Xóa ảnh phân khu", "Phân khu #" + id,
                "Xóa ảnh #" + imageId, "url=" + img.getImgUrl(), null);
        return ResponseEntity.ok(Map.of("message", "Đã xóa ảnh phân khu"));
    }

    // ====================== BANNER KHUYẾN MÃI ======================

    @GetMapping("/banners")
    public List<Map<String, Object>> getAllBanners() {
        return bannerRepository.findAllByOrderByIdDesc().stream()
                .map(this::toBannerDto)
                .toList();
    }

    @PostMapping(value = "/banners/upload-image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, String>> uploadBannerImage(@RequestParam("file") MultipartFile file) {
        String imgUrl = ImageUploadHelper.saveImage(uploadDir, "banners", "banner", file);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("imgUrl", imgUrl));
    }

    @PostMapping("/banners")
    @Transactional
    public ResponseEntity<Map<String, Object>> createBanner(@RequestBody Map<String, Object> body) {
        Object rawUrl = body.get("imgUrl");
        Object rawVoucherId = body.get("voucherId");
        if (rawUrl == null || rawUrl.toString().trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng nhập hoặc tải ảnh banner.");
        }
        if (rawVoucherId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng chọn voucher cho banner.");
        }

        Integer voucherId;
        try {
            voucherId = Integer.valueOf(rawVoucherId.toString());
        } catch (NumberFormatException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mã voucher không hợp lệ.");
        }
        Voucher voucher = voucherRepository.findById(voucherId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy voucher #" + voucherId));

        PromotionalProgramImage banner = new PromotionalProgramImage();
        banner.setImgUrl(rawUrl.toString().trim());
        banner.setVoucher(voucher);
        PromotionalProgramImage saved = bannerRepository.save(banner);

        activityLogManagerService.record("Thêm banner khuyến mãi", "Banner #" + saved.getId(),
                "Gắn voucher " + voucher.getVoucherCode(), null, "url=" + saved.getImgUrl());
        return ResponseEntity.status(HttpStatus.CREATED).body(toBannerDto(saved));
    }

    @DeleteMapping("/banners/{id}")
    @Transactional
    public ResponseEntity<Map<String, String>> deleteBanner(@PathVariable("id") Integer id) {
        PromotionalProgramImage banner = bannerRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy banner #" + id));
        String beforeData = "url=" + banner.getImgUrl();
        bannerRepository.delete(banner);
        activityLogManagerService.record("Xóa banner khuyến mãi", "Banner #" + id,
                "Xóa banner trang chủ", beforeData, null);
        return ResponseEntity.ok(Map.of("message", "Đã xóa banner"));
    }

    private Map<String, Object> toZoneDetail(Zone z) {
        List<Map<String, Object>> images = zoneImgRepository.findByZone_IdOrderByIdAsc(z.getId()).stream()
                .map(img -> Map.<String, Object>of("id", img.getId(), "imgUrl", img.getImgUrl()))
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

    private Map<String, Object> toBannerDto(PromotionalProgramImage b) {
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

    private static String strOrNull(Object val) {
        if (val == null) return null;
        String s = val.toString().trim();
        return s.isEmpty() ? null : s;
    }
}
