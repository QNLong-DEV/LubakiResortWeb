package com.lubaki.amenity.service.impl;

import com.lubaki.booking.enums.BookingStatus;
import com.lubaki.amenity.enums.ServiceStatus;
import com.lubaki.amenity.dto.ServiceDTO;
import com.lubaki.amenity.entity.ServiceEntity;
import com.lubaki.amenity.entity.TypeOfService;
import com.lubaki.booking.repository.BookingServiceRepository;
import com.lubaki.amenity.repository.ServiceRepository;
import com.lubaki.activitylog.service.ActivityLogManagerService;
import com.lubaki.amenity.service.ServiceManagerService;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ServiceManagerImpl implements ServiceManagerService {
    private final ServiceRepository serviceRepository;
    private final BookingServiceRepository bookingServiceRepository;
    private final ActivityLogManagerService activityLogManagerService;
    @PersistenceContext
    private EntityManager entityManager;

    @Override
    @Transactional
    public ServiceEntity save(ServiceEntity s) {
        if (s.getServiceName() == null || s.getServiceName().trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tên dịch vụ không được để trống.");
        }
        String trimmedName = s.getServiceName().trim();
        if (serviceRepository.existsByServiceNameIgnoreCase(trimmedName)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Tên dịch vụ '" + trimmedName + "' đã tồn tại.");
        }
        if (s.getServicePrice() == null || s.getServicePrice().signum() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Đơn giá dịch vụ phải lớn hơn 0.");
        }
        s.setServiceName(trimmedName);
        if (s.getImgUrl() != null) {
            String trimmedImg = s.getImgUrl().trim();
            s.setImgUrl(trimmedImg.isEmpty() ? null : trimmedImg);
        }
        if (s.getStatus() == null) {
            s.setStatus(ServiceStatus.ACTIVE);
        }
        if (s.getServiceType() == null || s.getServiceType().getId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng chọn loại dịch vụ.");
        }
        TypeOfService type = entityManager.find(TypeOfService.class, s.getServiceType().getId());
        if (type == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Loại dịch vụ không hợp lệ.");
        }
        s.setServiceType(type);
        // Lưu trước để nhật ký thao tác có đúng ID dịch vụ vừa tạo
        ServiceEntity saved = serviceRepository.save(s);
        activityLogManagerService.record(actionNameOf(saved.getStatus()), "Dịch vụ #" + saved.getId(),
                "Thêm dịch vụ mới", null, describe(saved));
        return saved;
    }

    @Override
    public List<ServiceEntity> getAll() {
        return serviceRepository.findAll();
    }

    @Override
    public List<ServiceDTO> getAllServiceManager() {
        return serviceRepository.getAllServiceManager();
    }

    @Override
    public List<TypeOfService> getServiceTypes() {
        return entityManager.createQuery("SELECT t FROM TypeOfService t ORDER BY t.id ASC", TypeOfService.class)
                .getResultList();
    }

    @Override
    @Transactional
    public ServiceEntity update(Integer id, ServiceEntity s) {
        ServiceEntity existing = serviceRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy dịch vụ #" + id));

        String beforeData = describe(existing);   // dữ liệu trước khi thay đổi, cho nhật ký thao tác
        if (s.getServiceName() != null) {
            String trimmedName = s.getServiceName().trim();
            if (trimmedName.isEmpty()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tên dịch vụ không được để trống.");
            }
            if (serviceRepository.existsByServiceNameIgnoreCaseAndIdNot(trimmedName, id)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Tên dịch vụ '" + trimmedName + "' đã tồn tại.");
            }
            existing.setServiceName(trimmedName);
        }
        if (s.getServicePrice() != null) {
            if (s.getServicePrice().signum() <= 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Đơn giá dịch vụ phải lớn hơn 0.");
            }
            existing.setServicePrice(s.getServicePrice());
        }
        if (s.getServiceDescription() != null) {
            existing.setServiceDescription(s.getServiceDescription());
        }
        if (s.getImgUrl() != null) {
            String trimmedImg = s.getImgUrl().trim();
            existing.setImgUrl(trimmedImg.isEmpty() ? null : trimmedImg);
        }
        if (s.getStatus() != null) {
            existing.setStatus(s.getStatus());
        }
        if (s.getServiceType() != null && s.getServiceType().getId() != null) {
            TypeOfService type = entityManager.find(TypeOfService.class, s.getServiceType().getId());
            if (type == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Loại dịch vụ không hợp lệ.");
            }
            existing.setServiceType(type);
        }
        ServiceEntity updated = serviceRepository.save(existing);
        activityLogManagerService.record(actionNameOf(updated.getStatus()), "Dịch vụ #" + updated.getId(),
                "Cập nhật dịch vụ", beforeData, describe(updated));
        return updated;
    }

    @Override
    public ServiceDTO getByIdManager(Integer id) {
        ServiceDTO dto = serviceRepository.getByIdManager(id);
        if (dto == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy dịch vụ #" + id);
        }
        return dto;
    }

    @Override
    @Transactional
    public boolean updateInActiveStatus(Integer id) {
        ServiceEntity existing = serviceRepository.findById(id).orElse(null);
        if (existing == null) {
            return false;
        }

        // UC44: Từ chối xóa nếu dịch vụ đang nằm trong đơn đặt phòng chưa hoàn tất
        boolean inUnfinishedBookings = bookingServiceRepository.existsByService_IdAndBooking_StatusIn(
                id,
                List.of(BookingStatus.PENDING, BookingStatus.CONFIRMED, BookingStatus.CHECKED_IN)
        );
        if (inUnfinishedBookings) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Không thể xóa dịch vụ vì đang nằm trong đơn đặt phòng chưa hoàn tất (PENDING/CONFIRMED/CHECKED_IN)."
            );
        }

        String beforeData = describe(existing);
        boolean usedInAnyBooking = bookingServiceRepository.existsByService_Id(id);

        // UC44: Chưa từng nằm trong đơn nào -> xóa cứng khỏi DB
        if (!usedInAnyBooking) {
            serviceRepository.delete(existing);
            activityLogManagerService.record(
                    "Xóa vĩnh viễn dịch vụ",
                    "Dịch vụ #" + id,
                    "Xóa dịch vụ",
                    beforeData,
                    null
            );
            return true;
        }

        // UC44: Đã từng nằm trong đơn đã hoàn tất/hủy -> xóa mềm (chuyển INACTIVE)
        boolean updated = serviceRepository.updateInActiveStatus(id) > 0;
        if (updated) {
            existing.setStatus(ServiceStatus.INACTIVE);
            activityLogManagerService.record(
                    actionNameOf(ServiceStatus.INACTIVE),
                    "Dịch vụ #" + id,
                    "Xóa dịch vụ",
                    beforeData,
                    describe(existing)
            );
        }
        return updated;
    }

    // Ảnh chụp các trường chính của dịch vụ, dùng cho dữ liệu trước / sau trong nhật ký thao tác
    private static String describe(ServiceEntity service) {
        return String.format("serviceName=%s, servicePrice=%s, status=%s, serviceTypeId=%s",
                service.getServiceName(), service.getServicePrice(), service.getStatus(),
                service.getServiceType() != null ? service.getServiceType().getId() : null);
    }

    private static String actionNameOf(ServiceStatus status) {
        return switch (status) {
            case ACTIVE -> "Dịch vụ sẵn sàng";
            case OUT_OF_SERVICE -> "Dịch vụ ngừng phục vụ";
            case INACTIVE -> "Dịch vụ không sẵn sàng";
        };
    }
}
