package com.lubaki.controller;

import com.lubaki.entity.Room;
import com.lubaki.service.RoomService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rooms")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class RoomController {

    private final RoomService roomService;



    @GetMapping
    public List<Map<String, Object>> getAllRooms() {
        return roomService.getAllRoomsNative();
    }

    @GetMapping("/list")
    public List<Room> getAllRooms2() {
        return roomService.getAllRooms();
    }
}
