package com.lubaki.controller;

import com.lubaki.dto.AccountResponse;
import com.lubaki.dto.ChangePasswordRequest;
import com.lubaki.dto.LoginRequest;
import com.lubaki.dto.RegisterRequest;
import com.lubaki.service.AccountService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AccountController {

    private final AccountService accountService;

    public AccountController(AccountService accountService) {
        this.accountService = accountService;
    }

    @PostMapping("/register")
    public ResponseEntity<AccountResponse> register(@Valid @RequestBody RegisterRequest request) {
        AccountResponse response = accountService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<AccountResponse> login(@Valid @RequestBody LoginRequest request) {
        AccountResponse response = accountService.login(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/change-password/{id}")
    public ResponseEntity<Map<String, String>> changePassword(
            @PathVariable("id") Integer id,
            @Valid @RequestBody ChangePasswordRequest request) {
        accountService.changePassword(id, request);
        return ResponseEntity.ok(Map.of("message", "Đổi mật khẩu thành công"));
    }

    @GetMapping("/profile/{id}")
    public ResponseEntity<AccountResponse> getProfile(@PathVariable("id") Integer id) {
        return ResponseEntity.ok(accountService.getById(id));
    }
}
