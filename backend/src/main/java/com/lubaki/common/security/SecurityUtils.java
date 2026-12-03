package com.lubaki.common.security;

import com.lubaki.account.enums.AccountRole;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

public final class SecurityUtils {
    private SecurityUtils() {
    }

    public static void requireSelf(CustomUserDetails principal, Integer targetAccountId) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Vui lòng đăng nhập");
        }
        if (targetAccountId == null || !principal.getAccountId().equals(targetAccountId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền thao tác trên tài khoản này");
        }
    }

    public static void requireSelfOrManager(CustomUserDetails principal, Integer targetAccountId) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Vui lòng đăng nhập");
        }
        boolean isManager = principal.getRole() == AccountRole.MANAGER;
        boolean isSelf = targetAccountId != null && principal.getAccountId().equals(targetAccountId);
        if (!isManager && !isSelf) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền truy cập tài khoản này");
        }
    }
}