package com.lubaki.booking.controller;

import com.lubaki.booking.dto.BookingDetailDTO;
import com.lubaki.booking.service.impl.BookingDetailServiceImpl;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;

@RestController
@RequestMapping("/api/manager/bookingdetail")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
@Tag(name = "11. Manager - Bookings & Details", description = "Quản lý đơn đặt phòng, hóa đơn, phụ phí, no-show và chi tiết giờ nhận/trả")
public class BookingDetailManagerController {

    private final BookingDetailServiceImpl bookingDetailService;

    @GetMapping("/{id}")
    public BookingDetailDTO getById(@PathVariable("id")Integer id){
        return bookingDetailService.getById(id);
    }


    @PutMapping
    public boolean updateCheckInCheckOutTime(@RequestParam("CheckInDate")LocalDate CheckInDate,@RequestParam("CheckInTime") LocalTime checkInTime,@RequestParam("CheckOutDate")LocalDate CheckOutDate,@RequestParam("CheckOutTime") LocalTime CheckOutTime,@RequestParam("bookingId")Integer bookingId ){
        return bookingDetailService.updateCheckInCheckOutTime(CheckInDate,checkInTime,CheckOutDate,CheckOutTime,bookingId);
    }

}
