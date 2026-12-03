package com.lubaki;

import com.lubaki.account.enums.AccountRole;
import com.lubaki.account.enums.AccountStatus;
import com.lubaki.account.dto.AccountResponse;
import com.lubaki.account.dto.ChangePasswordRequest;
import com.lubaki.account.dto.LoginRequest;
import com.lubaki.account.dto.RegisterRequest;
import com.lubaki.account.entity.Account;
import com.lubaki.account.repository.AccountRepository;
import com.lubaki.account.service.AccountService;
import com.lubaki.account.service.impl.AccountServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

public class AccountAuthServiceTest {

    private AccountRepository accountRepository;
    private PasswordEncoder passwordEncoder;
    private AccountService accountService;

    @BeforeEach
    void setUp() {
        accountRepository = mock(AccountRepository.class);
        passwordEncoder = new BCryptPasswordEncoder();
        accountService = new AccountServiceImpl(accountRepository, passwordEncoder, "target/test-uploads");
    }

    @Test
    void testRegisterHashesPasswordWithBCrypt() {
        RegisterRequest request = new RegisterRequest();
        request.setUserName("testuser");
        request.setPassWord("PlainSecret@123");
        request.setEmail("testuser@example.com");

        when(accountRepository.existsByUserName("testuser")).thenReturn(false);
        when(accountRepository.existsByEmail("testuser@example.com")).thenReturn(false);
        when(accountRepository.save(any(Account.class))).thenAnswer(invocation -> {
            Account acc = invocation.getArgument(0);
            acc.setId(100);
            return acc;
        });

        AccountResponse response = accountService.register(request);

        assertNotNull(response);
        assertEquals("testuser", response.getUserName());

        ArgumentCaptor<Account> captor = ArgumentCaptor.forClass(Account.class);
        verify(accountRepository).save(captor.capture());
        Account saved = captor.getValue();

        // Kiểm tra mật khẩu lưu vào database không phải plaintext mà là hash BCrypt
        assertNotEquals("PlainSecret@123", saved.getPassWord());
        assertTrue(saved.getPassWord().startsWith("$2a$") || saved.getPassWord().startsWith("$2b$"));
        assertTrue(passwordEncoder.matches("PlainSecret@123", saved.getPassWord()));
    }

    @Test
    void testLoginWithCorrectPasswordSucceeds() {
        Account mockAccount = new Account();
        mockAccount.setId(1);
        mockAccount.setUserName("customer01");
        mockAccount.setPassWord(passwordEncoder.encode("Customer01@123"));
        mockAccount.setStatus(AccountStatus.ACTIVE);
        mockAccount.setRole(AccountRole.CUSTOMER);

        when(accountRepository.findByUserName("customer01")).thenReturn(Optional.of(mockAccount));

        LoginRequest loginRequest = new LoginRequest();
        loginRequest.setUserName("customer01");
        loginRequest.setPassWord("Customer01@123");

        AccountResponse response = accountService.login(loginRequest);
        assertNotNull(response);
        assertEquals("customer01", response.getUserName());
    }

    @Test
    void testLoginWithIncorrectPasswordThrowsException() {
        Account mockAccount = new Account();
        mockAccount.setId(1);
        mockAccount.setUserName("customer01");
        mockAccount.setPassWord(passwordEncoder.encode("Customer01@123"));
        mockAccount.setStatus(AccountStatus.ACTIVE);

        when(accountRepository.findByUserName("customer01")).thenReturn(Optional.of(mockAccount));

        LoginRequest loginRequest = new LoginRequest();
        loginRequest.setUserName("customer01");
        loginRequest.setPassWord("WrongPassword");

        assertThrows(IllegalArgumentException.class, () -> accountService.login(loginRequest));
    }

    @Test
    void testChangePasswordHashesNewPassword() {
        Account mockAccount = new Account();
        mockAccount.setId(1);
        mockAccount.setUserName("customer01");
        mockAccount.setPassWord(passwordEncoder.encode("OldPassword@123"));
        mockAccount.setStatus(AccountStatus.ACTIVE);

        when(accountRepository.findById(1)).thenReturn(Optional.of(mockAccount));

        ChangePasswordRequest request = new ChangePasswordRequest();
        request.setOldPassword("OldPassword@123");
        request.setNewPassword("NewPassword@456");

        accountService.changePassword(1, request);

        verify(accountRepository).save(mockAccount);
        assertTrue(passwordEncoder.matches("NewPassword@456", mockAccount.getPassWord()));
        assertFalse(passwordEncoder.matches("OldPassword@123", mockAccount.getPassWord()));
    }
}
