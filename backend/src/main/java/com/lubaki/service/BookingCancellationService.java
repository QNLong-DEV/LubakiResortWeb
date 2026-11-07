package com.lubaki.service;

import com.lubaki.dto.BookingCancellationResponse;
import com.lubaki.dto.NoShowRequest;

import java.util.List;
import java.util.Optional;

public interface BookingCancellationService {
    BookingCancellationResponse recordNoShow(Integer bookingId, NoShowRequest request);
    Optional<BookingCancellationResponse> getByBooking(Integer bookingId);
    List<BookingCancellationResponse> getByAccount(Integer accountId);
}
