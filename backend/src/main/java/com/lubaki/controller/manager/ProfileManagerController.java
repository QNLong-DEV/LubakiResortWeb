package com.lubaki.controller.manager;

import com.lubaki.dto.AccountResponse;
import com.lubaki.dto.ChangePasswordRequest;
import com.lubaki.dto.UploadProfileRequest;
import com.lubaki.enums.AccountRole;
import com.lubaki.security.CustomUserDetails;
import com.lubaki.security.SecurityUtils;
import com.lubaki.service.AccountService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

/**
 * Cập nhật hồ sơ & đổi mật khẩu cho Quản lý (không yêu cầu reCAPTCHA như trang khách).
 */
@RestController
@RequestMapping("/api/manager/profile")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class ProfileManagerController {

    private final AccountService accountService;

    @PutMapping("/{id}")
    public ResponseEntity<AccountResponse> updateProfile(
            @PathVariable("id") Integer id,
            @Valid @RequestBody UploadProfileRequest request,
            @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, id);
        requireManager(id);
        return ResponseEntity.ok(accountService.updateProfile(id, request));
    }

    @PostMapping("/{id}/change-password")
    public ResponseEntity<Map<String, String>> changePassword(
            @PathVariable("id") Integer id,
            @Valid @RequestBody ChangePasswordRequest request,
            @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, id);
        requireManager(id);
        accountService.changePassword(id, request);
        return ResponseEntity.ok(Map.of("message", "Đổi mật khẩu thành công"));
    }

    private void requireManager(Integer id) {
        AccountResponse account = accountService.getById(id);
        if (account.getRole() != AccountRole.MANAGER) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Tài khoản này không phải quản lý.");
        }
    }
}
