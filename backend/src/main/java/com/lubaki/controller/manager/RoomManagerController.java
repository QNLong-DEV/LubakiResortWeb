package com.lubaki.controller.manager;

import com.lubaki.dto.RoomDTO;
import com.lubaki.dto.RoomDetailDTO;
import com.lubaki.entity.Room;
import com.lubaki.service.impl.manager.RoomManagerServiceImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/manager/rooms")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class RoomManagerController {

    private final RoomManagerServiceImpl roomManagerService;

    @GetMapping("/list")
    public List<Room> getAl2l() {
        return roomManagerService.getAllRooms();
    }

    // GET /api/manager/rooms: Trả về danh sách RoomDTO
    @GetMapping
    public List<RoomDTO> getAll() {
        return roomManagerService.getAllRoomManager();
    }

    // GET /api/manager/rooms/room-types: Danh mục loại phòng
    @GetMapping("/room-types")
    public List<Map<String, Object>> getRoomTypes() {
        return roomManagerService.getRoomTypesMetadata();
    }

    // GET /api/manager/rooms/floors: Danh mục tầng & khu vực
    @GetMapping("/floors")
    public List<Map<String, Object>> getFloors() {
        return roomManagerService.getFloorsMetadata();
    }

    // GET /api/manager/rooms/{id}: Lấy toàn bộ chi tiết phòng
    @GetMapping("/{id}")
    public RoomDetailDTO getDetail(@PathVariable("id") Integer id) {
        return roomManagerService.getById(id);
    }
     
    @PutMapping("/{id}")
    public Map<String, Object> updateRoom(@PathVariable("id") Integer id, @RequestBody Room r) {
        Room updated = roomManagerService.updateRoom(id, r);
        return Map.of(
            "id", updated.getId(),
            "roomNumber", updated.getRoomNumber(),
            "status", "SUCCESS",
            "message", "Cập nhật thông tin phòng thành công"
        );
    }

    @PostMapping
    public Map<String, Object> save(@RequestBody Room r){
        Room created = roomManagerService.createRoom(r);
        return Map.of(
            "id", created.getId(),
            "roomNumber", created.getRoomNumber(),
            "status", "SUCCESS",
            "message", "Tạo phòng mới thành công"
        );
    }
}
