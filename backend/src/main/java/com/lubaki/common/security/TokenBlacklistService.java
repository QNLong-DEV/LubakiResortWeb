package com.lubaki.common.security;

import org.springframework.stereotype.Service;

import java.util.Date;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * BM-05: Lưu các JWT đã chủ động đăng xuất để từ chối nếu bị dùng lại.
 */
@Service
public class TokenBlacklistService {

    private final Map<String, Date> revokedTokens = new ConcurrentHashMap<>();

    public void revoke(String token, Date expiresAt) {
        if (token == null || token.isBlank()) return;
        Date expiry = expiresAt != null ? expiresAt : new Date(System.currentTimeMillis() + 86_400_000L);
        revokedTokens.put(token, expiry);
    }

    public boolean isRevoked(String token) {
        if (token == null || token.isBlank()) return false;
        Date expiry = revokedTokens.get(token);
        if (expiry == null) {
            return false;
        }
        Date now = new Date();
        if (expiry.before(now)) {
            revokedTokens.remove(token);
            return false;
        }
        return true;
    }
}
