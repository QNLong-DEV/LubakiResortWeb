package com.lubaki.service.impl;

import com.lubaki.dto.BookingDTO;
import com.lubaki.dto.CustomerDTO;
import com.lubaki.repository.AccountRepository;
import com.lubaki.repository.BookingRepository;
import com.lubaki.service.CustomerManagerService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomerManagerServiceImpl implements CustomerManagerService {

    private final AccountRepository accountRepository;
    private final BookingRepository bookingRepository;

    @Override
    public List<CustomerDTO> getAllCustomers() {
        return accountRepository.getAllCustomers();
    }

    @Override
    public CustomerDTO getCustomerById(Integer id) {
        return accountRepository.findCustomerDetailById(id);
    }

    @Override
    public List<BookingDTO> getCustomerBookings(Integer customerId) {
        return bookingRepository.findBookingsByAccountId(customerId);
    }

    @Override
    @Transactional
    public void updateCustomerStatus(Integer id, String status) {
        if (status == null || status.trim().isEmpty()) {
            throw new IllegalArgumentException("Trạng thái không được để trống!");
        }
        accountRepository.updateCustomerStatus(id, status.toUpperCase().trim());
    }
}
