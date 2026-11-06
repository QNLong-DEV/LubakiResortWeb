package com.lubaki.service.impl;

import com.lubaki.dto.RoomDTO;
import com.lubaki.dto.RoomDetailDTO;
import com.lubaki.entity.Floor;
import com.lubaki.entity.Room;
import com.lubaki.entity.RoomType;
import com.lubaki.repository.RoomRepository;
import com.lubaki.service.RoomService;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class RoomManagerServiceImpl implements RoomService {

    private final RoomRepository roomRepository;

    @PersistenceContext
    private EntityManager entityManager;

    public RoomManagerServiceImpl(RoomRepository roomRepository) {
        this.roomRepository = roomRepository;
    }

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
        r.setStatus(room.getStatus());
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
        r.setFloor(entityManager.getReference(Floor.class, r.getFloor().getId()));
        r.setRoomType(entityManager.getReference(RoomType.class, r.getRoomType().getId()));

        Room savedRoom = roomRepository.save(r);
        if (r.getImageUrl() != null && !r.getImageUrl().trim().isEmpty()) {
            roomRepository.insertRoomImage(r.getImageUrl().trim(), savedRoom.getId());
        }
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
}
