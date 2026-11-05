package com.lubaki.service;

import com.lubaki.dto.BookingQuoteRequest;
import com.lubaki.dto.BookingQuoteResponse;

public interface BookingQuoteService {
    BookingQuoteResponse quote(BookingQuoteRequest request);
}
