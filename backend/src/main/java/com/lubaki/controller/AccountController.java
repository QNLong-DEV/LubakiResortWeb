package com.lubaki.controller;

import com.lubaki.dto.*;
import com.lubaki.service.AccountService;
import com.lubaki.service.RecaptchaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AccountController {

    private final AccountService accountService;
    private final RecaptchaService recaptchaService;

    public AccountController(AccountService accountService, RecaptchaService recaptchaService) {
        this.accountService = accountService;
        this.recaptchaService = recaptchaService;
    }

    @PostMapping("/register")
    public ResponseEntity<AccountResponse> register(@Valid @RequestBody RegisterRequest request,
                                                    @RequestHeader(value = RecaptchaService.HEADER, required = false) String captchaToken) {
        recaptchaService.verify(captchaToken);
        AccountResponse response = accountService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<AccountResponse> login(@Valid @RequestBody LoginRequest request,
                                                 @RequestHeader(value = RecaptchaService.HEADER, required = false) String captchaToken) {
        recaptchaService.verify(captchaToken);
        AccountResponse response = accountService.login(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/change-password/{id}")
    public ResponseEntity<Map<String, String>> changePassword(
            @PathVariable("id") Integer id,
            @Valid @RequestBody ChangePasswordRequest request,
            @RequestHeader(value = RecaptchaService.HEADER, required = false) String captchaToken) {
        recaptchaService.verify(captchaToken);
        accountService.changePassword(id, request);
        return ResponseEntity.ok(Map.of("message", "Đổi mật khẩu thành công"));
    }

    @GetMapping("/profile/{id}")
    public ResponseEntity<AccountResponse> getProfile(@PathVariable("id") Integer id) {
        return ResponseEntity.ok(accountService.getById(id));
    }

    @PutMapping("/profile/{id}")
    public ResponseEntity<AccountResponse> updateProfile(@PathVariable("id") Integer id,
                                                         @Valid @RequestBody UploadProfileRequest request,
                                                         @RequestHeader(value = RecaptchaService.HEADER, required = false) String captchaToken) {
        recaptchaService.verify(captchaToken);
        return ResponseEntity.ok(accountService.updateProfile(id, request));
    }

    /** Tải ảnh đại diện (multipart, trường "file"): JPG, PNG hoặc WEBP, tối đa 2MB */
    @PostMapping(value = "/profile/{id}/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<AccountResponse> updateAvatar(@PathVariable("id") Integer id,
                                                        @RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(accountService.updateAvatar(id, file));
    }
}
