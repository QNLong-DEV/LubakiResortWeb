package com.lubaki.controller;

import com.lubaki.dto.*;
import com.lubaki.security.CustomUserDetails;
import com.lubaki.security.JwtService;
import com.lubaki.security.SecurityUtils;
import com.lubaki.service.AccountService;
import com.lubaki.service.RecaptchaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AccountController {

    private final AccountService accountService;
    private final RecaptchaService recaptchaService;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AccountController(AccountService accountService,
                             RecaptchaService recaptchaService,
                             AuthenticationManager authenticationManager,
                             JwtService jwtService) {
        this.accountService = accountService;
        this.recaptchaService = recaptchaService;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public ResponseEntity<AccountResponse> register(@Valid @RequestBody RegisterRequest request,
                                                    @RequestHeader(value = RecaptchaService.HEADER, required = false) String captchaToken) {
        recaptchaService.verify(captchaToken);
        AccountResponse response = accountService.register(request);
        String token = jwtService.generateToken(
                response.getAccountID(),
                response.getUserName(),
                response.getRole().name()
        );
        attachToken(response, token);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request,
                                   @RequestHeader(value = RecaptchaService.HEADER, required = false) String captchaToken) {
        recaptchaService.verify(captchaToken);
        try {
            Authentication auth = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getUserName(), request.getPassWord()));
            CustomUserDetails principal = (CustomUserDetails) auth.getPrincipal();
            AccountResponse response = AccountResponse.fromEntity(principal.getAccount());
            attachToken(response, jwtService.generateToken(principal));
            return ResponseEntity.ok(response);
        } catch (DisabledException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Tài khoản đang bị khóa hoặc ngưng hoạt động"));
        } catch (AuthenticationException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Tên đăng nhập hoặc mật khẩu không chính xác"));
        }
    }

    @PostMapping("/change-password/{id}")
    public ResponseEntity<Map<String, String>> changePassword(
            @PathVariable("id") Integer id,
            @Valid @RequestBody ChangePasswordRequest request,
            @RequestHeader(value = RecaptchaService.HEADER, required = false) String captchaToken,
            @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, id);
        recaptchaService.verify(captchaToken);
        accountService.changePassword(id, request);
        return ResponseEntity.ok(Map.of("message", "Đổi mật khẩu thành công"));
    }

    @GetMapping("/profile/{id}")
    public ResponseEntity<AccountResponse> getProfile(@PathVariable("id") Integer id,
                                                      @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelfOrManager(principal, id);
        return ResponseEntity.ok(accountService.getById(id));
    }

    @PutMapping("/profile/{id}")
    public ResponseEntity<AccountResponse> updateProfile(@PathVariable("id") Integer id,
                                                         @Valid @RequestBody UploadProfileRequest request,
                                                         @RequestHeader(value = RecaptchaService.HEADER, required = false) String captchaToken,
                                                         @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, id);
        recaptchaService.verify(captchaToken);
        return ResponseEntity.ok(accountService.updateProfile(id, request));
    }

    /** Tải ảnh đại diện (multipart, trường "file"): JPG, PNG hoặc WEBP, tối đa 2MB */
    @PostMapping(value = "/profile/{id}/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<AccountResponse> updateAvatar(@PathVariable("id") Integer id,
                                                        @RequestParam("file") MultipartFile file,
                                                        @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, id);
        return ResponseEntity.ok(accountService.updateAvatar(id, file));
    }

    private void attachToken(AccountResponse response, String token) {
        response.setAccessToken(token);
        response.setTokenType("Bearer");
        response.setExpiresIn(jwtService.getExpirationSeconds());
    }
}