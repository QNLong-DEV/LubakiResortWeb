package com.lubaki.service.impl;

import com.lubaki.enums.AccountRole;
import com.lubaki.enums.AccountStatus;
import com.lubaki.dto.AccountResponse;
import com.lubaki.dto.ChangePasswordRequest;
import com.lubaki.dto.LoginRequest;
import com.lubaki.dto.RegisterRequest;
import com.lubaki.entity.Account;
import com.lubaki.repository.AccountRepository;
import com.lubaki.service.AccountService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AccountServiceImpl implements AccountService {

    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder;

    public AccountServiceImpl(AccountRepository accountRepository, PasswordEncoder passwordEncoder) {
        this.accountRepository = accountRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public AccountResponse register(RegisterRequest request) {
        if (accountRepository.existsByUserName(request.getUserName())) {
            throw new IllegalArgumentException("Tên đăng nhập đã tồn tại: " + request.getUserName());
        }
        if (request.getEmail() != null && !request.getEmail().isBlank()
                && accountRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email đã được sử dụng: " + request.getEmail());
        }

        Account account = new Account();
        account.setUserName(request.getUserName());
        // Mật khẩu được băm bằng BCryptPasswordEncoder trước khi lưu database
        account.setPassWord(passwordEncoder.encode(request.getPassWord()));
        account.setRole(AccountRole.CUSTOMER);
        account.setStatus(AccountStatus.ACTIVE);
        account.setFirstName(request.getFirstName());
        account.setLastName(request.getLastName());
        account.setPhone(request.getPhone());
        account.setEmail(request.getEmail());
        account.setDateBorn(request.getDateBorn());
        account.setGender(request.getGender());

        Account saved = accountRepository.save(account);
        return AccountResponse.fromEntity(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public AccountResponse login(LoginRequest request) {
        Account account = accountRepository.findByUserName(request.getUserName())
                .orElseThrow(() -> new IllegalArgumentException("Tên đăng nhập hoặc mật khẩu không chính xác"));

        // Sử dụng passwordEncoder.matches để kiểm tra mật khẩu đã băm
        if (!passwordEncoder.matches(request.getPassWord(), account.getPassWord())) {
            throw new IllegalArgumentException("Tên đăng nhập hoặc mật khẩu không chính xác");
        }

        if (account.getStatus() != AccountStatus.ACTIVE) {
            throw new IllegalStateException("Tài khoản đang bị khóa hoặc ngưng hoạt động");
        }

        return AccountResponse.fromEntity(account);
    }

    @Override
    @Transactional
    public void changePassword(Integer accountId, ChangePasswordRequest request) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy tài khoản với id: " + accountId));

        if (!passwordEncoder.matches(request.getOldPassword(), account.getPassWord())) {
            throw new IllegalArgumentException("Mật khẩu cũ không chính xác");
        }

        // Băm mật khẩu mới bằng BCrypt trước khi cập nhật
        account.setPassWord(passwordEncoder.encode(request.getNewPassword()));
        accountRepository.save(account);
    }

    @Override
    @Transactional(readOnly = true)
    public AccountResponse getById(Integer id) {
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy tài khoản với id: " + id));
        return AccountResponse.fromEntity(account);
    }
}
