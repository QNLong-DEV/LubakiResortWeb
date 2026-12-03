package com.lubaki.account.service;

/**
 * Kiểm tra token reCAPTCHA v2 ("Tôi không phải người máy") do frontend gửi lên trong header X-Recaptcha-Token.
 * Token sai, thiếu hoặc hết hạn thì ném ResponseStatusException 400.
 */
public interface RecaptchaService {

    /** Tên header frontend dùng để gửi token */
    String HEADER = "X-Recaptcha-Token";

    /** Dùng cho đăng nhập, đăng ký, cập nhật thông tin, đổi mật khẩu: mỗi token chỉ dùng được một lần */
    void verify(String token);
}
