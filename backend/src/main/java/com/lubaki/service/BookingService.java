package com.lubaki.service;

import com.lubaki.enums.BookingStatus;
import com.lubaki.dto.BookingDTO;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public interface BookingService {
    List<BookingDTO> getAll();
    void updateStatus(Integer bookingId, BookingStatus status);
    List<Map<String, Object>> getTypeOfFees();
    List<Map<String, Object>> getExtraFeesByBookingId(Integer bookingId);
    void addExtraFee(Integer bookingId, Integer typeOfFeeId, BigDecimal amount, String note);
    Integer createBooking(
        String nameOfCustomer,
        String phone,
        String email,
        Integer roomId,
        LocalDate checkInDate,
        LocalDate checkOutDate,
        Integer amountOfPeople,
        BookingStatus status
    );
    List<Map<String, Object>> getRooms();
}
