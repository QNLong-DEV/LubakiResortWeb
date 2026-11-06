package com.lubaki.service.impl;

import com.lubaki.dto.BookingDTO;
import com.lubaki.dto.BookingDetailDTO;
import com.lubaki.repository.BookingDetailRepository;
import com.lubaki.service.BookingDetailService;
import com.lubaki.service.BookingService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
@Service
@RequiredArgsConstructor
public class BookingDetailServiceImpl implements BookingDetailService {
    private final BookingDetailRepository bookingDetailRepository;

    @Override
    public BookingDetailDTO getById(Integer id) {
        return bookingDetailRepository.findByIdBookId(id);
    }
}
