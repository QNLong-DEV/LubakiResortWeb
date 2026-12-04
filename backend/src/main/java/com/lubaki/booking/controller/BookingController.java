package com.lubaki.booking.controller;

import com.lubaki.booking.dto.RepayBookingRequest;
import com.lubaki.booking.service.BookingRepayService;
import com.lubaki.booking.dto.BookingCancellationResponse;
import com.lubaki.booking.dto.BookingModificationResponse;
import com.lubaki.booking.dto.BookingQuoteRequest;
import com.lubaki.booking.dto.BookingQuoteResponse;
import com.lubaki.booking.dto.CancelBookingRequest;
import com.lubaki.booking.dto.CancellationQuoteResponse;
import com.lubaki.booking.dto.CreateBookingRequest;
import com.lubaki.booking.dto.CreateBookingResponse;
import com.lubaki.booking.dto.CustomerOrderResponse;
import com.lubaki.booking.dto.UpdateBookingRequest;
import com.lubaki.booking.service.BookingCancellationService;
import com.lubaki.booking.service.BookingModificationService;
import com.lubaki.booking.service.BookingQuoteService;
import com.lubaki.booking.service.CustomerBookingQueryService;
import com.lubaki.booking.service.CustomerBookingService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import com.lubaki.common.security.CustomUserDetails;
import com.lubaki.common.security.SecurityUtils;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "http://localhost:5173")
@Tag(name = "05. Bookings (Khách hàng)", description = "Báo giá, tạo đơn, xem đơn, sửa đơn, hủy đơn và thanh toán lại")
public class BookingController {

    private final BookingQuoteService bookingQuoteService;
    private final BookingCancellationService cancellationService;
    private final CustomerBookingService customerBookingService;
    private final CustomerBookingQueryService customerBookingQueryService;
    private final BookingModificationService bookingModificationService;
    private final BookingRepayService bookingRepayService;

    public BookingController(BookingQuoteService bookingQuoteService,
                             BookingCancellationService cancellationService,
                             CustomerBookingService customerBookingService,
                             CustomerBookingQueryService customerBookingQueryService,
                             BookingModificationService bookingModificationService,
                             BookingRepayService bookingRepayService) {
        this.bookingQuoteService = bookingQuoteService;
        this.cancellationService = cancellationService;
        this.customerBookingService = customerBookingService;
        this.customerBookingQueryService = customerBookingQueryService;
        this.bookingModificationService = bookingModificationService;
        this.bookingRepayService = bookingRepayService;
    }

    @GetMapping
    public List<CustomerOrderResponse> getMyBookings(@RequestParam("accountId") Integer accountId,
                                                     @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, accountId);
        return customerBookingQueryService.getMyBookings(accountId);
    }

    @GetMapping("/{id}")
    public CustomerOrderResponse getMyBooking(@PathVariable("id") Integer id,
                                              @RequestParam("accountId") Integer accountId,
                                              @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, accountId);
        return customerBookingQueryService.getMyBooking(id, accountId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CreateBookingResponse createBooking(@Valid @RequestBody CreateBookingRequest request,
                                               @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, request.accountId());
        return customerBookingService.createBooking(request);
    }

    @PostMapping("/quote")
    public BookingQuoteResponse quote(@Valid @RequestBody BookingQuoteRequest request,
                                      @AuthenticationPrincipal CustomUserDetails principal) {
        if (request.accountId() != null) {
            SecurityUtils.requireSelf(principal, request.accountId());
        }
        return bookingQuoteService.quote(request);
    }

    @PostMapping("/{id}/modification/quote")
    public BookingModificationResponse previewModification(@PathVariable("id") Integer id,
                                                           @Valid @RequestBody UpdateBookingRequest request,
                                                           @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, request.accountId());
        return bookingModificationService.preview(id, request);
    }

    @PutMapping("/{id}")
    public BookingModificationResponse updateBooking(@PathVariable("id") Integer id,
                                                     @Valid @RequestBody UpdateBookingRequest request,
                                                     @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, request.accountId());
        return bookingModificationService.apply(id, request);
    }

    @GetMapping("/cancellations")
    public List<BookingCancellationResponse> getCancellations(@RequestParam("accountId") Integer accountId,
                                                              @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, accountId);
        return cancellationService.getByAccount(accountId);
    }

    @GetMapping("/{id}/cancellation-quote")
    public CancellationQuoteResponse previewCancellation(@PathVariable("id") Integer id,
                                                         @RequestParam("accountId") Integer accountId,
                                                         @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, accountId);
        return cancellationService.previewCancellation(id, accountId);
    }

    @PostMapping("/{id}/cancel")
    public BookingCancellationResponse cancelBooking(@PathVariable("id") Integer id,
                                                     @Valid @RequestBody CancelBookingRequest request,
                                                     @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, request.accountId());
        return cancellationService.cancelByCustomer(id, request);
    }

    // UC18: xem giá mới trước khi thanh toán lại đơn hết hạn (voucher có lỗi thì trả voucherError, chưa đổi gì)
    @PostMapping("/{id}/repay/quote")
    public BookingQuoteResponse previewRepay(@PathVariable("id") Integer id,
                                             @Valid @RequestBody RepayBookingRequest request,
                                             @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, request.accountId());
        return bookingRepayService.previewRepay(id, request);
    }

    // UC18: đưa đơn hết hạn về chờ thanh toán (giữ phòng 15 phút mới), sau đó khách thanh toán VNPay
    @PostMapping("/{id}/repay")
    public CreateBookingResponse repay(@PathVariable("id") Integer id,
                                       @Valid @RequestBody RepayBookingRequest request,
                                       @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, request.accountId());
        return bookingRepayService.repay(id, request);
    }
}
