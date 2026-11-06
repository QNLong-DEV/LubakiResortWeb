package com.lubaki.service.impl;

import com.lubaki.dto.BookingDTO;
import com.lubaki.dto.CustomerDTO;
import com.lubaki.entity.Account;
import com.lubaki.repository.AccountRepository;
import com.lubaki.repository.BookingRepository;
import com.lubaki.service.CustomerManagerService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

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

    @Override
    @Transactional
    public CustomerDTO updateCustomer(Integer id, Map<String, Object> body) {
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy khách hàng với ID: " + id));

        if (body.containsKey("firstName") && body.get("firstName") != null) {
            account.setFirstName(body.get("firstName").toString().trim());
        }
        if (body.containsKey("lastName") && body.get("lastName") != null) {
            account.setLastName(body.get("lastName").toString().trim());
        }
        if (body.containsKey("phone")) {
            account.setPhone(body.get("phone") != null ? body.get("phone").toString().trim() : null);
        }
        if (body.containsKey("email") && body.get("email") != null) {
            String newEmail = body.get("email").toString().trim();
            if (!newEmail.equalsIgnoreCase(account.getEmail()) && accountRepository.existsByEmail(newEmail)) {
                throw new IllegalArgumentException("Email '" + newEmail + "' đã được sử dụng bởi tài khoản khác!");
            }
            account.setEmail(newEmail);
        }
        if (body.containsKey("gender") && body.get("gender") != null) {
            account.setGender(body.get("gender").toString().trim().toUpperCase());
        }
        if (body.containsKey("dateBorn") && body.get("dateBorn") != null && !body.get("dateBorn").toString().trim().isEmpty()) {
            account.setDateBorn(LocalDate.parse(body.get("dateBorn").toString().trim()));
        }
        if (body.containsKey("status") && body.get("status") != null) {
            account.setStatus(body.get("status").toString().trim().toUpperCase());
        }

        accountRepository.save(account);
        return accountRepository.findCustomerDetailById(id);
    }
}
