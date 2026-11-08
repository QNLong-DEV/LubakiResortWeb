package com.lubaki.service.impl;

import com.lubaki.enums.ActivityLogStatus;
import com.lubaki.enums.RoomStatus;
import com.lubaki.dto.RoomDTO;
import com.lubaki.dto.RoomDetailDTO;
import com.lubaki.entity.ActivityLog;
import com.lubaki.entity.Floor;
import com.lubaki.entity.Room;
import com.lubaki.entity.RoomType;
import com.lubaki.repository.RoomRepository;
import com.lubaki.service.ActivityLogManagerService;
import com.lubaki.service.RoomService;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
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
        String actionName = actionNameOf(r.getStatus());
        ActivityLog log = new ActivityLog();
        log.setAction(actionName);
        log.setTarget("Phòng #" + roomId);
        log.setDescription("Chuyển trạng thái sang " + r.getStatus());
        log.setPerformedBy("Quản lý");
        log.setStatus(ActivityLogStatus.SUCCESS);
        log.setCreatedAt(LocalDateTime.now());
        activityLogManagerService.save(log);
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
        String actionName = actionNameOf(r.getStatus());
        ActivityLog log = new ActivityLog();
        log.setAction(actionName);
        log.setTarget("Room #" + r.getId());
        log.setDescription("Chuyển trạng thái sang " +r.getStatus());
        log.setPerformedBy("Quản lý");
        log.setStatus(ActivityLogStatus.SUCCESS);
        log.setCreatedAt(LocalDateTime.now());
        activityLogManagerService.save(log);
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

    private static String actionNameOf(RoomStatus status) {
        return switch (status) {
            case ACTIVE -> "Phòng sẵn sàng";
            case OUT_OF_SERVICE -> "Phòng ngừng phục vụ (bảo trì)";
            case INACTIVE -> "Phòng tạm ngưng hoạt động";
        };
    }
}
