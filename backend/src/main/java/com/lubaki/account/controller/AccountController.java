package com.lubaki.account.controller;


import com.lubaki.common.security.CustomUserDetails;
import com.lubaki.common.security.JwtService;
import com.lubaki.common.security.LoginAttemptService;
import com.lubaki.common.security.SecurityUtils;
import com.lubaki.common.security.TokenBlacklistService;
import com.lubaki.account.service.AccountService;
import com.lubaki.account.service.RecaptchaService;
import io.jsonwebtoken.JwtException;
import io.swagger.v3.oas.annotations.tags.Tag;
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
import com.lubaki.account.dto.AccountResponse;
import com.lubaki.account.dto.ChangePasswordRequest;
import com.lubaki.account.dto.LoginRequest;
import com.lubaki.account.dto.RegisterRequest;
import com.lubaki.account.dto.UploadProfileRequest;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
@Tag(name = "01. Auth & Profile", description = "Đăng ký, đăng nhập JWT, đăng xuất, xem/cập nhật hồ sơ và đổi mật khẩu")
public class AccountController {

    private final AccountService accountService;
    private final RecaptchaService recaptchaService;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final LoginAttemptService loginAttemptService;
    private final TokenBlacklistService tokenBlacklistService;

    public AccountController(AccountService accountService,
                             RecaptchaService recaptchaService,
                             AuthenticationManager authenticationManager,
                             JwtService jwtService,
                             LoginAttemptService loginAttemptService,
                             TokenBlacklistService tokenBlacklistService) {
        this.accountService = accountService;
        this.recaptchaService = recaptchaService;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.loginAttemptService = loginAttemptService;
        this.tokenBlacklistService = tokenBlacklistService;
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
        long lockedMinutes = loginAttemptService.getRemainingLockMinutes(request.getUserName());
        if (lockedMinutes > 0) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("message", "Nhập sai mật khẩu quá 5 lần. Vui lòng thử lại sau " + lockedMinutes + " phút."));
        }
        try {
            Authentication auth = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getUserName(), request.getPassWord()));
            loginAttemptService.loginSuccess(request.getUserName());
            CustomUserDetails principal = (CustomUserDetails) auth.getPrincipal();
            AccountResponse response = AccountResponse.fromEntity(principal.getAccount());
            attachToken(response, jwtService.generateToken(principal));
            return ResponseEntity.ok(response);
        } catch (DisabledException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Tài khoản đang bị khóa hoặc ngưng hoạt động"));
        } catch (AuthenticationException e) {
            loginAttemptService.loginFailed(request.getUserName());
            long justLocked = loginAttemptService.getRemainingLockMinutes(request.getUserName());
            if (justLocked > 0) {
                return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                        .body(Map.of("message", "Nhập sai mật khẩu 5 lần liên tiếp. Tài khoản tạm khóa đăng nhập " + justLocked + " phút."));
            }
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Tên đăng nhập hoặc mật khẩu không chính xác"));
        }
    }

    /** BM-05: Hủy hiệu lực JWT hiện tại khi người dùng đăng xuất. */
    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logout(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7).trim();
            if (!token.isEmpty()) {
                try {
                    tokenBlacklistService.revoke(token, jwtService.extractExpiration(token));
                } catch (JwtException ignored) {
                    // Token đã hết hạn hoặc không hợp lệ thì coi như đã đăng xuất
                }
            }
        }
        return ResponseEntity.ok(Map.of("message", "Đăng xuất thành công"));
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