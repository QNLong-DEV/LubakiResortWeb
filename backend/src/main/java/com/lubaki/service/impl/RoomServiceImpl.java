package com.lubaki.service.impl;

import com.lubaki.entity.Room;
import com.lubaki.repository.RoomRepository;
import com.lubaki.service.RoomService;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;

@Service
public class RoomServiceImpl implements RoomService {

    private final RoomRepository roomRepository;

    public RoomServiceImpl(RoomRepository roomRepository) {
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
}
