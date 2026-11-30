package com.lubaki.service.impl.manager;

import com.lubaki.enums.AccountStatus;
import com.lubaki.dto.BookingDTO;
import com.lubaki.dto.CustomerDTO;
import com.lubaki.entity.Account;
import com.lubaki.repository.AccountRepository;
import com.lubaki.repository.BookingRepository;
import com.lubaki.service.manager.ActivityLogManagerService;
import com.lubaki.service.manager.CustomerManagerService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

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
        String beforeData = accountRepository.findById(id)
                .map(account -> "status=" + account.getStatus())
                .orElse(null);

        accountRepository.updateCustomerStatus(id, status.name());
        activityLogManagerService.record(actionNameOf(status), "Khách hàng #" + id,
                "Chuyển trạng thái tài khoản sang " + status, beforeData, "status=" + status);
    }

    private static String actionNameOf(AccountStatus status) {
        return switch (status) {
            case ACTIVE -> "Khách hàng khả dụng";
            case INACTIVE -> "Khách hàng ngưng hoạt động";
            case BANNED -> "Khóa tài khoản khách hàng";
        };
    }

    @Override
    @Transactional
    public CustomerDTO updateCustomer(Integer id, Account c) {
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy khách hàng với ID: " + id));

        String beforeData = describeCustomer(account);

        if (c.getFirstName() != null) {
            account.setFirstName(c.getFirstName().trim());
        }
        if (c.getLastName() != null) {
            account.setLastName(c.getLastName().trim());
        }
        if (c.getPhone() != null) {
            account.setPhone(c.getPhone().trim());
        }
        if (c.getEmail() != null && !c.getEmail().trim().isEmpty()) {
            account.setEmail(c.getEmail().trim());
        }
        if (c.getGender() != null) {
            account.setGender(c.getGender());
        }
        account.setDateBorn(c.getDateBorn());
        if (c.getStatus() != null) {
            account.setStatus(c.getStatus());
        }

        accountRepository.save(account);
        activityLogManagerService.record(actionNameOf(account.getStatus()), "Khách hàng #" + id,
                "Cập nhật thông tin khách hàng", beforeData, describeCustomer(account));
        return accountRepository.findCustomerDetailById(id);
    }

    private static String describeCustomer(Account account) {
        return String.format("name=%s %s, phone=%s, email=%s, gender=%s, dateBorn=%s, status=%s",
                account.getLastName(), account.getFirstName(), account.getPhone(),
                account.getEmail(), account.getGender(), account.getDateBorn(), account.getStatus());
    }
}
