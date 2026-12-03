package com.lubaki.account.dto;

/**
 * Chính sách mật khẩu theo tài liệu dự án (mục 2.3.2): hơn 8 ký tự (tức từ 9 ký tự),
 * có ít nhất một chữ hoa, một chữ thường, một chữ số và một ký tự đặc biệt.
 * Dùng chung cho đăng ký và đổi mật khẩu; frontend kiểm tra cùng quy tắc (SignupForm.jsx).
 */
public final class PasswordPolicy {

    public static final String REGEX = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{9,100}$";

    public static final String MESSAGE =
            "Mật khẩu phải có từ 9 đến 100 ký tự, gồm ít nhất một chữ hoa, một chữ thường, một chữ số và một ký tự đặc biệt";

    private PasswordPolicy() {
    }
}
