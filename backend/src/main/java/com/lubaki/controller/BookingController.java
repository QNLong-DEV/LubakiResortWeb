package com.lubaki.controller;

import com.lubaki.dto.BookingCancellationResponse;
import com.lubaki.dto.BookingQuoteRequest;
import com.lubaki.dto.BookingQuoteResponse;
import com.lubaki.service.BookingCancellationService;
import com.lubaki.service.BookingQuoteService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "http://localhost:5173")
public class BookingController {

    private final BookingQuoteService bookingQuoteService;
    private final BookingCancellationService cancellationService;

    public BookingController(BookingQuoteService bookingQuoteService,
                             BookingCancellationService cancellationService) {
        this.bookingQuoteService = bookingQuoteService;
        this.cancellationService = cancellationService;
    }

    @PostMapping("/quote")
    public BookingQuoteResponse quote(@Valid @RequestBody BookingQuoteRequest request) {
        return bookingQuoteService.quote(request);
    }

    @GetMapping("/cancellations")
    public List<BookingCancellationResponse> getCancellations(@RequestParam("accountId") Integer accountId) {
        return cancellationService.getByAccount(accountId);
    }
}
