package com.lubaki.controller;

import com.lubaki.dto.BookingDTO;
import com.lubaki.service.BookingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/manager/bookings")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class BookingManagerController {

    private final BookingService bookingService;

    @GetMapping
    public List<BookingDTO> getAll() {
        return bookingService.getAll();
    }

    @GetMapping("/rooms")
    public List<Map<String, Object>> getRooms() {
        return bookingService.getRooms();
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Map<String, String>> updateStatus(
            @PathVariable("id") Integer id,
            @RequestParam("status") String status
    ) {
        bookingService.updateStatus(id, status);
        return ResponseEntity.ok(Map.of("message", "Cập nhật trạng thái thành công"));
    }

    @GetMapping("/type-of-fees")
    public List<Map<String, Object>> getTypeOfFees() {
        return bookingService.getTypeOfFees();
    }

    @GetMapping("/{id}/extra-fees")
    public List<Map<String, Object>> getExtraFees(@PathVariable("id") Integer id) {
        return bookingService.getExtraFeesByBookingId(id);
    }

    @PostMapping("/{id}/extra-fees")
    public ResponseEntity<Map<String, String>> addExtraFee(
            @PathVariable("id") Integer id,
            @RequestBody Map<String, Object> body
    ) {
        Integer typeOfFeeId = Integer.valueOf(body.get("typeOfFeeId").toString());
        BigDecimal amount = new BigDecimal(body.get("amount").toString());
        String note = body.getOrDefault("note", "").toString();

        bookingService.addExtraFee(id, typeOfFeeId, amount, note);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("message", "Thêm chi phí phát sinh thành công"));
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> createBooking(@RequestBody Map<String, Object> body) {
        String name = body.get("nameOfCustomer").toString();
        String phone = body.getOrDefault("phoneOfCustomer", "").toString();
        String email = body.getOrDefault("emailOfCustomer", "").toString();
        Integer roomId = Integer.valueOf(body.get("roomId").toString());
        LocalDate checkIn = LocalDate.parse(body.get("checkInDate").toString());
        LocalDate checkOut = LocalDate.parse(body.get("checkOutDate").toString());
        Integer people = body.containsKey("amountOfPeople") ? Integer.valueOf(body.get("amountOfPeople").toString()) : 2;
        String status = body.getOrDefault("status", "CONFIRMED").toString();

        Integer bookingId = bookingService.createBooking(name, phone, email, roomId, checkIn, checkOut, people, status);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("bookingID", bookingId, "message", "Tạo đặt phòng thành công"));
    }
}
