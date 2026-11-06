package com.lubaki.service;

import com.lubaki.entity.Room;
import java.util.List;
import java.util.Map;

public interface RoomService {
    List<Room> getAllRooms();
    List<Map<String, Object>> getAllRoomsNative();
}
