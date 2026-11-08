package com.lubaki.service.impl;

import com.lubaki.enums.AccountStatus;
import com.lubaki.enums.ActivityLogStatus;
import com.lubaki.dto.BookingDTO;
import com.lubaki.dto.CustomerDTO;
import com.lubaki.entity.Account;
import com.lubaki.entity.ActivityLog;
import com.lubaki.repository.AccountRepository;
import com.lubaki.repository.BookingRepository;
import com.lubaki.service.ActivityLogManagerService;
import com.lubaki.service.CustomerManagerService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class CustomerManagerServiceImpl implements CustomerManagerService {

    private final AccountRepository accountRepository;
    private final BookingRepository bookingRepository;
    private final ActivityLogManagerService activityLogManagerService;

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
    public void updateCustomerStatus(Integer id, AccountStatus status) {
        if (status == null) {
            throw new IllegalArgumentException("Trạng thái không được để trống!");
        }

        accountRepository.updateCustomerStatus(id, status.name());
    }

    @Override
    @Transactional
    public CustomerDTO updateCustomer(Integer id, Account c) {
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy khách hàng với ID: " + id));

        accountRepository.save(account);
        AccountStatus newStatus = c.getStatus() != null ? c.getStatus() : account.getStatus();
        String actionName = switch (newStatus) {
            case ACTIVE -> "Khách hàng khả dụng";
            case INACTIVE -> "Khách hàng ngưng hoạt động";
            case BANNED -> "Khóa tài khoản khách hàng";
        };
        ActivityLog log = new ActivityLog();
        log.setAction(actionName);
        log.setTarget("Khach Hang #" + id);
        log.setDescription("Chuyển trạng thái sang " + newStatus);
        log.setPerformedBy("Quản lý");
        log.setStatus(ActivityLogStatus.SUCCESS);
        log.setCreatedAt(LocalDateTime.now());
        activityLogManagerService.save(log);
        return accountRepository.findCustomerDetailById(id);
    }
}
