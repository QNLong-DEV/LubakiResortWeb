package com.lubaki.booking.service;

import com.lubaki.booking.dto.BookingDetailDTO;

import java.time.LocalDate;
import java.time.LocalTime;

public interface BookingDetailService {
    BookingDetailDTO getById(Integer id);
    boolean updateCheckInCheckOutTime(LocalDate checkInDate, LocalTime checkInTime,LocalDate checkOutDate,LocalTime checkOutTime,Integer bookingId);
}
