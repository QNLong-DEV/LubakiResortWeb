package com.lubaki.controller.manager;

import com.lubaki.dto.BookingDetailDTO;
import com.lubaki.service.impl.manager.BookingDetailServiceImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;

@RestController
@RequestMapping("/api/manager/bookingdetail")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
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
