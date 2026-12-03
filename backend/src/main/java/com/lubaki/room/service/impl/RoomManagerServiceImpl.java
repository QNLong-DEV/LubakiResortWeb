package com.lubaki.room.service.impl;

import com.lubaki.room.enums.RoomStatus;
import com.lubaki.room.dto.RoomDTO;
import com.lubaki.room.dto.RoomDetailDTO;
import com.lubaki.room.entity.Floor;
import com.lubaki.room.entity.Room;
import com.lubaki.room.entity.RoomImage;
import com.lubaki.room.entity.RoomType;
import com.lubaki.booking.repository.BookingDetailRepository;
import com.lubaki.room.repository.RoomImageRepository;
import com.lubaki.room.repository.RoomRepository;
import com.lubaki.activitylog.service.ActivityLogManagerService;
import com.lubaki.room.service.RoomService;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RoomManagerServiceImpl implements RoomService {

    private final RoomRepository roomRepository;
    private final RoomImageRepository roomImageRepository;
    private final BookingDetailRepository bookingDetailRepository;
    private final ActivityLogManagerService activityLogManagerService;
    @PersistenceContext
    private EntityManager entityManager;



    @Override
    public List<Room> getAllRooms() {
        return roomRepository.findAll();
    }

    @Override
    public List<Map<String, Object>> getAllRoomsNative() {
        return roomRepository.getAllRoomsNative();
    }

    @Override
    public List<RoomDTO> getAllRoomManager() {
        return roomRepository.getAllRoomsForManager();
    }

    @Override
    @Transactional
    public Room updateRoom(Integer roomId, Room room) {
        Room r = roomRepository.findById(roomId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy phòng với ID: " + roomId));

        if (room.getBasePrice() != null && room.getBasePrice().signum() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Đơn giá phòng phải lớn hơn 0.");
        }

        // QTG-03, QTH-01, QTH-02, UC38: nếu phòng đang có đơn chưa hoàn tất thì chặn sửa thông tin cốt lõi và liệt kê mã đơn
        List<Integer> blockingIds = bookingDetailRepository.findActiveOrUpcomingBookingIds(roomId, LocalDate.now());
        if (!blockingIds.isEmpty()) {
            String affectedOrders = blockingIds.stream()
                    .map(id -> "#" + id)
                    .collect(Collectors.joining(", "));
            if (room.getStatus() != null && room.getStatus() != RoomStatus.ACTIVE && room.getStatus() != r.getStatus()) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Phòng đang có đơn đặt phòng chưa hoàn tất (" + affectedOrders + "), không thể chuyển sang bảo trì hoặc tạm ngưng.");
            }
            String oldNumber = r.getRoomNumber() == null ? "" : r.getRoomNumber().trim();
            String oldName = r.getRoomName() == null ? "" : r.getRoomName().trim();
            boolean priceChanged = room.getBasePrice() != null && r.getBasePrice() != null
                    && room.getBasePrice().compareTo(r.getBasePrice()) != 0;
            boolean numberChanged = room.getRoomNumber() != null && !Objects.equals(room.getRoomNumber().trim(), oldNumber);
            boolean nameChanged = room.getRoomName() != null && !Objects.equals(room.getRoomName().trim(), oldName);
            boolean typeChanged = room.getRoomType() != null && room.getRoomType().getId() != null
                    && r.getRoomType() != null && !Objects.equals(room.getRoomType().getId(), r.getRoomType().getId());
            if (priceChanged || numberChanged || nameChanged || typeChanged) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Phòng đang có đơn chưa hoàn tất (" + affectedOrders + "), chỉ được sửa mô tả hoặc hình ảnh.");
            }
        }

        String beforeData = describe(r);   // dữ liệu trước khi thay đổi, cho nhật ký thao tác
        if (room.getRoomNumber() != null && !room.getRoomNumber().trim().isEmpty()) {
            String nextNumber = room.getRoomNumber().trim();
            if (roomRepository.existsByRoomNumberIgnoreCaseAndIdNot(nextNumber, roomId)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Số phòng '" + nextNumber + "' đã tồn tại.");
            }
            r.setRoomNumber(nextNumber);
        }
        if (room.getRoomName() != null) {
            r.setRoomName(room.getRoomName().trim());
        }
        if (room.getDescription() != null) {
            r.setDescription(room.getDescription());
        }
        if (room.getBasePrice() != null) {
            r.setBasePrice(room.getBasePrice());
        }
        if (room.getStatus() != null) {
            r.setStatus(room.getStatus());
        }
        if (room.getFloor() != null && room.getFloor().getId() != null) {
            r.setFloor(entityManager.getReference(Floor.class, room.getFloor().getId()));
        }
        if (room.getRoomType() != null && room.getRoomType().getId() != null) {
            r.setRoomType(entityManager.getReference(RoomType.class, room.getRoomType().getId()));
        }
        Room updated = roomRepository.save(r);
        if (room.getImageUrl() != null) {
            String nextUrl = room.getImageUrl().trim();
            List<RoomImage> existingImages = roomImageRepository.findByRoom_IdInOrderByIdAsc(List.of(r.getId()));
            if (nextUrl.isEmpty()) {
                // Xóa trắng ô URL trong form sửa -> xóa ảnh đại diện đầu tiên nếu có
                if (!existingImages.isEmpty()) {
                    roomImageRepository.delete(existingImages.get(0));
                }
            } else if (existingImages.isEmpty()) {
                RoomImage newImage = new RoomImage();
                newImage.setRoom(updated);
                newImage.setImgUrl(nextUrl);
                roomImageRepository.save(newImage);
            } else {
                RoomImage primary = existingImages.get(0);
                primary.setImgUrl(nextUrl);
                roomImageRepository.save(primary);
            }
        }
        activityLogManagerService.record(actionNameOf(r.getStatus()), "Phòng #" + roomId,
                "Cập nhật thông tin phòng", beforeData, describe(updated, room.getImageUrl()));
        return updated;
    }

    @Override
    @Transactional
    public Room createRoom(Room r) {
        if (r.getRoomNumber() == null || r.getRoomNumber().trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Số phòng không được để trống!");
        }
        String roomNumber = r.getRoomNumber().trim();
        if (roomRepository.existsByRoomNumberIgnoreCase(roomNumber)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Số phòng '" + roomNumber + "' đã tồn tại.");
        }
        r.setRoomNumber(roomNumber);

        if (r.getBasePrice() == null || r.getBasePrice().signum() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Đơn giá phòng phải lớn hơn 0.");
        }
        if (r.getFloor() == null || r.getFloor().getId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thông tin tầng (floorId) không được để trống!");
        }
        if (r.getRoomType() == null || r.getRoomType().getId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thông tin loại phòng (roomTypeId) không được để trống!");
        }
        r.setId(null);
        if (r.getStatus() == null) {
            r.setStatus(RoomStatus.ACTIVE);
        }
        r.setFloor(entityManager.getReference(Floor.class, r.getFloor().getId()));
        r.setRoomType(entityManager.getReference(RoomType.class, r.getRoomType().getId()));

        Room savedRoom = roomRepository.save(r);
        if (r.getImageUrl() != null && !r.getImageUrl().trim().isEmpty()) {
            roomRepository.insertRoomImage(r.getImageUrl().trim(), savedRoom.getId());
        }
        // Thêm mới: không có dữ liệu trước
        activityLogManagerService.record(actionNameOf(savedRoom.getStatus()), "Phòng #" + savedRoom.getId(),
                "Tạo phòng mới", null, describe(savedRoom, r.getImageUrl()));
        return savedRoom;
    }

    @Override
    public RoomDetailDTO getById(Integer id) {
        return roomRepository.findRoomDetailById(id);
    }

    @Override
    public List<Map<String, Object>> getRoomTypesMetadata() {
        return roomRepository.getRoomTypesMetadata();
    }

    @Override
    public List<Map<String, Object>> getFloorsMetadata() {
        return roomRepository.getFloorsMetadata();
    }

    /** Lấy danh sách ảnh gallery của phòng (UC38). */
    public List<Map<String, Object>> getRoomImages(Integer roomId) {
        return roomImageRepository.findByRoom_IdInOrderByIdAsc(List.of(roomId)).stream()
                .map(img -> Map.<String, Object>of("id", img.getId(), "imgUrl", img.getImgUrl()))
                .toList();
    }

    /** Thêm 1 ảnh mới vào gallery của phòng (UC38). */
    @Transactional
    public Map<String, Object> addRoomImage(Integer roomId, String imgUrl) {
        if (imgUrl == null || imgUrl.trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Đường dẫn ảnh không được để trống.");
        }
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy phòng #" + roomId));
        RoomImage image = new RoomImage();
        image.setRoom(room);
        image.setImgUrl(imgUrl.trim());
        RoomImage saved = roomImageRepository.save(image);
        activityLogManagerService.record("Thêm ảnh phòng", "Phòng #" + roomId,
                "Thêm ảnh vào album phòng", null, "imageId=" + saved.getId() + ", url=" + saved.getImgUrl());
        return Map.of("id", saved.getId(), "imgUrl", saved.getImgUrl());
    }

    /** Xóa 1 ảnh khỏi gallery của phòng (UC38). */
    @Transactional
    public void deleteRoomImage(Integer roomId, Integer imageId) {
        RoomImage image = roomImageRepository.findById(imageId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy ảnh #" + imageId));
        if (image.getRoom() == null || !image.getRoom().getId().equals(roomId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ảnh không thuộc phòng #" + roomId);
        }
        String beforeData = "imageId=" + image.getId() + ", url=" + image.getImgUrl();
        roomImageRepository.delete(image);
        activityLogManagerService.record("Xóa ảnh phòng", "Phòng #" + roomId,
                "Xóa ảnh khỏi album phòng", beforeData, null);
    }

    // Ảnh chụp các trường chính của phòng, dùng cho dữ liệu trước / sau trong nhật ký thao tác
    private static String describe(Room room) {
        return describe(room, null);
    }

    private static String describe(Room room, String imageUrl) {
        String text = String.format("roomNumber=%s, roomName=%s, basePrice=%s, status=%s, floorId=%s, roomTypeId=%s",
                room.getRoomNumber(), room.getRoomName(), room.getBasePrice(), room.getStatus(),
                room.getFloor() != null ? room.getFloor().getId() : null,
                room.getRoomType() != null ? room.getRoomType().getId() : null);
        return imageUrl != null && !imageUrl.isBlank() ? text + ", imageUrl=" + imageUrl.trim() : text;
    }

    private static String actionNameOf(RoomStatus status) {
        return switch (status) {
            case ACTIVE -> "Phòng sẵn sàng";
            case OUT_OF_SERVICE -> "Phòng ngừng phục vụ (bảo trì)";
            case INACTIVE -> "Phòng tạm ngưng hoạt động";
        };
    }
}
