package com.lubaki.controller;

import com.lubaki.dto.CustomerRoomResponse;
import com.lubaki.dto.RoomAvailabilityResponse;
import com.lubaki.entity.Room;
import com.lubaki.service.CustomerRoomService;
import com.lubaki.service.RoomService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

/** API xem phòng cho khách hàng. */
@RestController
@RequestMapping("/api/rooms")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class RoomController {

    private final CustomerRoomService customerRoomService;
    private final RoomService roomService;

    // API #1 - GET /api/rooms?checkIn=2026-12-01&checkOut=2026-12-03&guests=2&roomTypeId=1
    // Chỉ phòng ACTIVE. Có checkIn/checkOut thì mỗi phòng có thêm "available".
    @GetMapping
    public List<CustomerRoomResponse> getRooms(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkIn,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkOut,
            @RequestParam(required = false) Integer guests,
            @RequestParam(required = false) Integer roomTypeId
    ) {
        return customerRoomService.getRooms(checkIn, checkOut, guests, roomTypeId);
    }

    // API #2 - GET /api/rooms/{id}: chi tiết phòng kèm toàn bộ ảnh
    @GetMapping("/{id}")
    public CustomerRoomResponse getRoom(@PathVariable("id") Integer id) {
        return customerRoomService.getRoom(id);
    }

    // API #3 - GET /api/rooms/{id}/availability?checkIn=&checkOut=
    // Không truyền ngày: chỉ trả các khoảng ngày đã kín (bookedRanges).
    @GetMapping("/{id}/availability")
    public RoomAvailabilityResponse getAvailability(
            @PathVariable("id") Integer id,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkIn,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkOut
    ) {
        return customerRoomService.getAvailability(id, checkIn, checkOut);
    }

    // Danh sách entity thô (gồm cả phòng không hoạt động), giữ lại cho tương thích cũ
    @GetMapping("/list")
    public List<Room> getAllRooms2() {
        return roomService.getAllRooms();
    }
}
