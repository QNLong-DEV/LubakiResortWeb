package com.lubaki.account.controller;

import com.lubaki.account.dto.AccountResponse;
import com.lubaki.account.dto.ChangePasswordRequest;
import com.lubaki.account.dto.RegisterRequest;
import com.lubaki.account.dto.UploadProfileRequest;
import com.lubaki.account.enums.AccountRole;
import com.lubaki.common.security.CustomUserDetails;
import com.lubaki.common.security.SecurityUtils;
import com.lubaki.account.service.AccountService;
import com.lubaki.account.service.RecaptchaService;
import com.lubaki.activitylog.service.ActivityLogManagerService;
import io.swagger.v3.oas.annotations.tags.Tag;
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
@Tag(name = "18. Manager - Profile", description = "Cập nhật hồ sơ và đổi mật khẩu quản lý")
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

    @PostMapping("/managers")
    public ResponseEntity<AccountResponse> createManagerAccount(
            @Valid @RequestBody RegisterRequest request,
            @AuthenticationPrincipal CustomUserDetails principal) {
        if (principal == null || principal.getRole() != AccountRole.MANAGER) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Chỉ quản lý mới có quyền tạo tài khoản quản lý.");
        }
        AccountResponse created = accountService.createManagerAccount(request);
        activityLogManagerService.record(
                "Tạo tài khoản quản lý",
                "Tài khoản #" + created.getAccountID(),
                "Quản lý #" + principal.getAccountId() + " tạo tài khoản quản lý mới: " + created.getUserName(),
                null,
                formatProfileSummary(created)
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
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
