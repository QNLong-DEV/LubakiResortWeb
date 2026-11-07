package com.lubaki.service;

import com.lubaki.dto.RoomDTO;
import com.lubaki.dto.RoomDetailDTO;
import com.lubaki.entity.Room;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public interface RoomService {
    List<Room> getAllRooms();
    List<Map<String, Object>> getAllRoomsNative();
    List<RoomDTO> getAllRoomManager();
    Room updateRoom(Integer roomId, Room room);
    Room createRoom(Room r);
    public RoomDetailDTO getById(Integer id);
    List<Map<String, Object>> getRoomTypesMetadata();
    List<Map<String, Object>> getFloorsMetadata();
}
