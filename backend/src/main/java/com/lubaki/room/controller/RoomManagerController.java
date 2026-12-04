package com.lubaki.room.controller;

import com.lubaki.room.dto.RoomDTO;
import com.lubaki.room.dto.RoomDetailDTO;
import com.lubaki.room.entity.Room;
import com.lubaki.room.service.impl.RoomManagerServiceImpl;
import com.lubaki.common.util.ImageUploadHelper;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/manager/rooms")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
@Tag(name = "12. Manager - Rooms", description = "Quản lý phòng, loại phòng, tầng và thư viện ảnh phòng")
public class RoomManagerController {

    private final RoomManagerServiceImpl roomManagerService;

    @Value("${app.upload-dir:uploads}")
    private String uploadDir;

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

    /** Tải file ảnh phòng (JPG, PNG, WEBP <= 2MB), trả về /uploads/rooms/... */
    @PostMapping(value = "/upload-image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, String>> uploadRoomImage(@RequestParam("file") MultipartFile file) {
        String imgUrl = ImageUploadHelper.saveImage(uploadDir, "rooms", "room", file);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("imgUrl", imgUrl));
    }

    @GetMapping("/{id}/images")
    public List<Map<String, Object>> getRoomImages(@PathVariable("id") Integer id) {
        return roomManagerService.getRoomImages(id);
    }

    @PostMapping("/{id}/images")
    public ResponseEntity<Map<String, Object>> addRoomImage(
            @PathVariable("id") Integer id,
            @RequestBody Map<String, String> body) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(roomManagerService.addRoomImage(id, body.get("imgUrl")));
    }

    @DeleteMapping("/{id}/images/{imageId}")
    public ResponseEntity<Map<String, String>> deleteRoomImage(
            @PathVariable("id") Integer id,
            @PathVariable("imageId") Integer imageId) {
        roomManagerService.deleteRoomImage(id, imageId);
        return ResponseEntity.ok(Map.of("message", "Đã xóa ảnh phòng"));
    }
}
