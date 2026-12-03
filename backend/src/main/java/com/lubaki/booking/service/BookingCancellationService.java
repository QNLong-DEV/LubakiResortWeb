package com.lubaki.booking.service;

import com.lubaki.booking.dto.BookingCancellationResponse;
import com.lubaki.booking.dto.CancelBookingRequest;
import com.lubaki.booking.dto.CancellationQuoteResponse;
import com.lubaki.booking.dto.NoShowRequest;

import java.util.List;
import java.util.Optional;

public interface BookingCancellationService {
    CancellationQuoteResponse previewCancellation(Integer bookingId, Integer accountId);
    BookingCancellationResponse cancelByCustomer(Integer bookingId, CancelBookingRequest request);
    BookingCancellationResponse recordNoShow(Integer bookingId, NoShowRequest request);
    Optional<BookingCancellationResponse> getByBooking(Integer bookingId);
    List<BookingCancellationResponse> getByAccount(Integer accountId);
    BookingCancellationResponse markRefunded(Integer bookingId);
}
