package com.lubaki.controller.manager;

import com.lubaki.dto.AccountResponse;
import com.lubaki.dto.ChangePasswordRequest;
import com.lubaki.dto.UploadProfileRequest;
import com.lubaki.enums.AccountRole;
import com.lubaki.security.CustomUserDetails;
import com.lubaki.security.SecurityUtils;
import com.lubaki.service.AccountService;
import com.lubaki.service.RecaptchaService;
import com.lubaki.service.manager.ActivityLogManagerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

/**
 * Cập nhật hồ sơ & đổi mật khẩu cho Quản lý.
 */
@RestController
@RequestMapping("/api/manager/profile")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class ProfileManagerController {

    private final AccountService accountService;
    private final RecaptchaService recaptchaService;
    private final ActivityLogManagerService activityLogManagerService;

    @PutMapping("/{id}")
    public ResponseEntity<AccountResponse> updateProfile(
            @PathVariable("id") Integer id,
            @Valid @RequestBody UploadProfileRequest request,
            @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, id);
        requireManager(id);
        AccountResponse before = accountService.getById(id);
        AccountResponse updated = accountService.updateProfile(id, request);
        activityLogManagerService.record(
                "Cập nhật hồ sơ",
                "Tài khoản #" + id,
                "Quản lý cập nhật thông tin cá nhân",
                formatProfileSummary(before),
                formatProfileSummary(updated)
        );
        return ResponseEntity.ok(updated);
    }

    @PostMapping("/{id}/change-password")
    public ResponseEntity<Map<String, String>> changePassword(
            @PathVariable("id") Integer id,
            @Valid @RequestBody ChangePasswordRequest request,
            @RequestHeader(value = RecaptchaService.HEADER, required = false) String captchaToken,
            @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, id);
        requireManager(id);
        recaptchaService.verify(captchaToken);
        accountService.changePassword(id, request);
        activityLogManagerService.record(
                "Đổi mật khẩu",
                "Tài khoản #" + id,
                "Quản lý đổi mật khẩu tài khoản",
                null,
                "Đã cập nhật mật khẩu mới"
        );
        return ResponseEntity.ok(Map.of("message", "Đổi mật khẩu thành công"));
    }

    private String formatProfileSummary(AccountResponse acc) {
        return String.format("%s %s (%s)",
                acc.getLastName() != null ? acc.getLastName() : "",
                acc.getFirstName() != null ? acc.getFirstName() : "",
                acc.getEmail() != null ? acc.getEmail() : "").trim();
    }

    private void requireManager(Integer id) {
        AccountResponse account = accountService.getById(id);
        if (account.getRole() != AccountRole.MANAGER) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Tài khoản này không phải quản lý.");
        }
    }
}
