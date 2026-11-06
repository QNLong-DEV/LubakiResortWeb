package com.lubaki.controller;

import com.lubaki.service.RoomService;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rooms")
@CrossOrigin(origins = "http://localhost:5173")
public class RoomController {

    private final RoomService roomService;

    public RoomController(RoomService roomService) {
        this.roomService = roomService;
    }

    @GetMapping
    public List<Map<String, Object>> getAllRooms() {
        return roomService.getAllRoomsNative();
    }
}
