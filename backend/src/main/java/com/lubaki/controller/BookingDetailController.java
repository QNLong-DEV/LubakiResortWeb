package com.lubaki.controller;

import com.lubaki.dto.BookingDetailDTO;
import com.lubaki.service.BookingDetailService;
import com.lubaki.service.impl.BookingDetailServiceImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/manager/bookingdetail")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class BookingDetailController {

    private final BookingDetailServiceImpl bookingDetailService;

    @GetMapping("/{id}")
    public BookingDetailDTO getById(@PathVariable("id")Integer id){
        return bookingDetailService.getById(id);
    }
}
