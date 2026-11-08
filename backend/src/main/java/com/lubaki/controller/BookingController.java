package com.lubaki.controller;

import com.lubaki.dto.BookingCancellationResponse;
import com.lubaki.dto.BookingQuoteRequest;
import com.lubaki.dto.BookingQuoteResponse;
import com.lubaki.dto.CreateBookingRequest;
import com.lubaki.dto.CreateBookingResponse;
import com.lubaki.dto.CustomerOrderResponse;
import com.lubaki.service.BookingCancellationService;
import com.lubaki.service.BookingQuoteService;
import com.lubaki.service.CustomerBookingQueryService;
import com.lubaki.service.CustomerBookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "http://localhost:5173")
public class BookingController {

    private final BookingQuoteService bookingQuoteService;
    private final BookingCancellationService cancellationService;
    private final CustomerBookingService customerBookingService;
    private final CustomerBookingQueryService customerBookingQueryService;

    public BookingController(BookingQuoteService bookingQuoteService,
                             BookingCancellationService cancellationService,
                             CustomerBookingService customerBookingService,
                             CustomerBookingQueryService customerBookingQueryService) {
        this.bookingQuoteService = bookingQuoteService;
        this.cancellationService = cancellationService;
        this.customerBookingService = customerBookingService;
        this.customerBookingQueryService = customerBookingQueryService;
    }

    // API #8 - GET /api/bookings?accountId=1 : lịch sử đặt phòng của khách, mới nhất trước
    @GetMapping
    public List<CustomerOrderResponse> getMyBookings(@RequestParam("accountId") Integer accountId) {
        return customerBookingQueryService.getMyBookings(accountId);
    }

    // API #9 - GET /api/bookings/{id}?accountId=1 : chi tiết đơn; đơn của người khác trả 404
    @GetMapping("/{id}")
    public CustomerOrderResponse getMyBooking(@PathVariable("id") Integer id,
                                              @RequestParam("accountId") Integer accountId) {
        return customerBookingQueryService.getMyBooking(id, accountId);
    }

    // API #5 - Khách tạo đơn đặt phòng: đơn PENDING + hóa đơn BOOKING (UNPAID), giữ phòng 15 phút
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CreateBookingResponse createBooking(@Valid @RequestBody CreateBookingRequest request) {
        return customerBookingService.createBooking(request);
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
