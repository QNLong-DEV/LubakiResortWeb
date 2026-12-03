package com.lubaki.common.security;

import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * BM-03: Tạm khóa đăng nhập 5 phút nếu nhập sai mật khẩu quá 5 lần liên tiếp.
 */
@Service
public class LoginAttemptService {

    public static final int MAX_FAILED_ATTEMPTS = 5;
    public static final Duration LOCK_DURATION = Duration.ofMinutes(5);

    private static class AttemptInfo {
        int failedCount;
        Instant lockedUntil;
    }

    private final Map<String, AttemptInfo> attempts = new ConcurrentHashMap<>();

    private String normalizeKey(String userName) {
        return userName == null ? "" : userName.trim().toLowerCase();
    }

    /** Trả về số phút còn lại nếu đang bị khóa (tối thiểu 1), ngược lại trả 0. */
    public long getRemainingLockMinutes(String userName) {
        String key = normalizeKey(userName);
        AttemptInfo info = attempts.get(key);
        if (info == null || info.lockedUntil == null) {
            return 0;
        }
        long secondsLeft = Duration.between(Instant.now(), info.lockedUntil).getSeconds();
        if (secondsLeft <= 0) {
            // Đã hết thời gian khóa -> reset bộ đếm
            attempts.remove(key);
            return 0;
        }
        return (secondsLeft + 59) / 60;
    }

    public void loginSuccess(String userName) {
        attempts.remove(normalizeKey(userName));
    }

    /** Ghi nhận 1 lần sai mật khẩu; đủ 5 lần thì khóa 5 phút. */
    public void loginFailed(String userName) {
        String key = normalizeKey(userName);
        if (key.isEmpty()) return;

        AttemptInfo info = attempts.computeIfAbsent(key, k -> new AttemptInfo());
        synchronized (info) {
            // Nếu lần khóa trước đã hết hạn thì đếm lại từ đầu
            if (info.lockedUntil != null && Instant.now().isAfter(info.lockedUntil)) {
                info.failedCount = 0;
                info.lockedUntil = null;
            }
            info.failedCount++;
            if (info.failedCount >= MAX_FAILED_ATTEMPTS) {
                info.lockedUntil = Instant.now().plus(LOCK_DURATION);
            }
        }
    }
}
