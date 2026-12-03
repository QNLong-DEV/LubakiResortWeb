package com.lubaki.room.controller;

import com.lubaki.room.dto.RoomReviewSummary;
import com.lubaki.review.service.ReviewService;
import com.lubaki.room.dto.CustomerRoomResponse;
import com.lubaki.room.dto.RoomAvailabilityResponse;
import com.lubaki.room.service.CustomerRoomService;
import io.swagger.v3.oas.annotations.tags.Tag;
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
@Tag(name = "02. Rooms (Khách hàng)", description = "Tra cứu danh sách phòng, chi tiết phòng, tình trạng trống và đánh giá")
public class RoomController {

    private final CustomerRoomService customerRoomService;
    private final ReviewService reviewService;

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

    // API #4 - GET /api/rooms/{id}/reviews?stars=5&page=0 : đánh giá của phòng (điểm trung bình, số đánh giá
    // theo từng mức sao, một trang 5 đánh giá mới nhất)
    @GetMapping("/{id}/reviews")
    public RoomReviewSummary getReviews(@PathVariable("id") Integer id,
                                        @RequestParam(value = "stars", required = false) Integer stars,
                                        @RequestParam(value = "page", defaultValue = "0") int page) {
        return reviewService.getRoomReviews(id, stars, page);
    }
}
