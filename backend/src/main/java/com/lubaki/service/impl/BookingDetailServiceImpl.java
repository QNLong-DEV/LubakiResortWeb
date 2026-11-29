package com.lubaki.service.impl;

import com.lubaki.dto.BookingDTO;
import com.lubaki.dto.BookingDetailDTO;
import com.lubaki.repository.BookingDetailRepository;
import com.lubaki.service.BookingDetailService;
import com.lubaki.service.BookingService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
@Service
@RequiredArgsConstructor
public class BookingDetailServiceImpl implements BookingDetailService {
    private final BookingDetailRepository bookingDetailRepository;

    @Override
    public BookingDetailDTO getById(Integer id) {
        return bookingDetailRepository.findByIdBookId(id);
    }

    @Transactional
    @Override
    public boolean updateCheckInCheckOutTime(LocalDate checkInDate, LocalTime checkInTime, LocalDate checkOutDate, LocalTime checkOutTime, Integer bookingId) {
        return bookingDetailRepository.updateCheckInCheckOutTime(checkInDate,checkInTime,checkOutDate,checkOutTime,bookingId) > 0;
    }
}
