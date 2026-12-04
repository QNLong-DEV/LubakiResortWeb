package com.lubaki.customer.service.impl;

import com.lubaki.account.entity.Account;
import com.lubaki.account.enums.AccountRole;
import com.lubaki.account.enums.AccountStatus;
import com.lubaki.account.repository.AccountRepository;
import com.lubaki.activitylog.service.ActivityLogManagerService;
import com.lubaki.booking.dto.BookingDTO;
import com.lubaki.booking.repository.BookingRepository;
import com.lubaki.customer.dto.CreateCustomerRequest;
import com.lubaki.customer.dto.CustomerDTO;
import com.lubaki.customer.service.CustomerManagerService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CustomerManagerServiceImpl implements CustomerManagerService {

    private final AccountRepository accountRepository;
    private final BookingRepository bookingRepository;
    private final ActivityLogManagerService activityLogManagerService;
    private final PasswordEncoder passwordEncoder;

    @Override
    public List<CustomerDTO> getAllCustomers() {
        return accountRepository.getAllCustomers();
    }

    @Override
    public CustomerDTO getCustomerById(Integer id) {
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy khách hàng #" + id));
        if (account.getRole() != AccountRole.CUSTOMER) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Tài khoản này không phải khách hàng.");
        }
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
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Trạng thái không được để trống!");
        }
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy khách hàng #" + id));
        if (account.getRole() != AccountRole.CUSTOMER) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Chỉ được đổi trạng thái tài khoản khách hàng.");
        }
        String beforeData = "status=" + account.getStatus();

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
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy khách hàng #" + id));
        if (account.getRole() != AccountRole.CUSTOMER) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Chỉ được chỉnh sửa tài khoản khách hàng.");
        }

        String beforeData = describeCustomer(account);

        if (c.getFirstName() != null) {
            account.setFirstName(c.getFirstName().trim());
        }
        if (c.getLastName() != null) {
            account.setLastName(c.getLastName().trim());
        }
        if (c.getPhone() != null) {
            String trimmedPhone = c.getPhone().trim();
            account.setPhone(trimmedPhone.isEmpty() ? null : trimmedPhone);
        }
        if (c.getEmail() != null && !c.getEmail().trim().isEmpty()) {
            String nextEmail = c.getEmail().trim();
            if (accountRepository.existsByEmailIgnoreCaseAndIdNot(nextEmail, id)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Email '" + nextEmail + "' đã được tài khoản khác sử dụng.");
            }
            account.setEmail(nextEmail);
        }
        if (c.getGender() != null) {
            account.setGender(c.getGender());
        }
        if (c.getDateBorn() != null) {
            account.setDateBorn(c.getDateBorn());
        }
        if (c.getStatus() != null) {
            account.setStatus(c.getStatus());
        }

        accountRepository.save(account);
        activityLogManagerService.record(actionNameOf(account.getStatus()), "Khách hàng #" + id,
                "Cập nhật thông tin khách hàng", beforeData, describeCustomer(account));
        return accountRepository.findCustomerDetailById(id);
    }

    @Override
    @Transactional
    public CustomerDTO createCustomer(CreateCustomerRequest request) {
        String fullName = request.fullName().trim();
        String phone = request.phone() == null || request.phone().isBlank() ? null : request.phone().trim();
        String email = request.email() == null || request.email().isBlank() ? null : request.email().trim();

        if (email != null && accountRepository.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email '" + email + "' đã được sử dụng.");
        }

        // Tách họ và tên để CONCAT(firstName, ' ', lastName) hiển thị đúng đầy đủ họ tên
        int lastSpace = fullName.lastIndexOf(' ');
        String firstName = lastSpace > 0 ? fullName.substring(0, lastSpace).trim() : fullName;
        String lastName = lastSpace > 0 ? fullName.substring(lastSpace + 1).trim() : "";

        // Tạo userName tự động không trùng cho khách tạo nhanh tại quầy
        String userName;
        do {
            userName = "kh_" + UUID.randomUUID().toString().replace("-", "").substring(0, 8);
        } while (accountRepository.existsByUserName(userName));

        Account account = new Account();
        account.setUserName(userName);
        account.setPassWord(passwordEncoder.encode(UUID.randomUUID().toString()));
        account.setRole(AccountRole.CUSTOMER);
        account.setStatus(AccountStatus.ACTIVE);
        account.setFirstName(firstName);
        account.setLastName(lastName);
        account.setPhone(phone);
        account.setEmail(email);

        Account saved = accountRepository.saveAndFlush(account);
        activityLogManagerService.record("Tạo khách hàng mới", "Khách hàng #" + saved.getId(),
                "Tạo nhanh tài khoản khách hàng tại quầy", null, describeCustomer(saved));
        return accountRepository.findCustomerDetailById(saved.getId());
    }

    private static String describeCustomer(Account account) {
        return String.format("name=%s %s, phone=%s, email=%s, gender=%s, dateBorn=%s, status=%s",
                account.getLastName(), account.getFirstName(), account.getPhone(),
                account.getEmail(), account.getGender(), account.getDateBorn(), account.getStatus());
    }
}
