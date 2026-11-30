package com.lubaki.service.impl.manager;

import com.lubaki.enums.RoomStatus;
import com.lubaki.dto.RoomDTO;
import com.lubaki.dto.RoomDetailDTO;
import com.lubaki.entity.Floor;
import com.lubaki.entity.Room;
import com.lubaki.entity.RoomType;
import com.lubaki.repository.RoomRepository;
import com.lubaki.service.manager.ActivityLogManagerService;
import com.lubaki.service.RoomService;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class RoomManagerServiceImpl implements RoomService {

    private final RoomRepository roomRepository;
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
                .orElseThrow(() -> new RuntimeException("Không tìm thấy phòng với ID: " + roomId));
        String beforeData = describe(r);   // dữ liệu trước khi thay đổi, cho nhật ký thao tác
        r.setRoomNumber(room.getRoomNumber());
        r.setRoomName(room.getRoomName());
        r.setDescription(room.getDescription());
        r.setBasePrice(room.getBasePrice());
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
        if (room.getImageUrl() != null && !room.getImageUrl().trim().isEmpty()) {
            int rows = roomRepository.updateRoomImage(room.getImageUrl().trim(), r.getId());
            if (rows == 0) {
                roomRepository.insertRoomImage(room.getImageUrl().trim(), r.getId());
            }
        }
        activityLogManagerService.record(actionNameOf(r.getStatus()), "Phòng #" + roomId,
                "Cập nhật thông tin phòng", beforeData, describe(updated, room.getImageUrl()));
        return updated;
    }

    @Override
    @Transactional
    public Room createRoom(Room r) {
        if (r.getFloor() == null || r.getFloor().getId() == null) {
            throw new IllegalArgumentException("Thông tin tầng (floorId) không được để trống!");
        }
        if (r.getRoomType() == null || r.getRoomType().getId() == null) {
            throw new IllegalArgumentException("Thông tin loại phòng (roomTypeId) không được để trống!");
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
