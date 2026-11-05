package com.lubaki.controller;

import com.lubaki.dto.BookingQuoteRequest;
import com.lubaki.dto.BookingQuoteResponse;
import com.lubaki.service.BookingQuoteService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "http://localhost:5173")
public class BookingController {

    private final BookingQuoteService bookingQuoteService;

    public BookingController(BookingQuoteService bookingQuoteService) {
        this.bookingQuoteService = bookingQuoteService;
    }

    @PostMapping("/quote")
    public BookingQuoteResponse quote(@Valid @RequestBody BookingQuoteRequest request) {
        return bookingQuoteService.quote(request);
    }
}
