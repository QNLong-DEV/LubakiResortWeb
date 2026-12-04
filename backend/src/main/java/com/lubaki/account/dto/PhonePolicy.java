package com.lubaki.account.dto;

/**
 * Quy tắc số điện thoại của khách: 10 chữ số, bắt đầu bằng 0.
 * Dùng chung cho đăng ký và cập nhật hồ sơ; frontend kiểm tra cùng quy tắc (validators.js).
 */
public final class PhonePolicy {

    public static final String REGEX = "^0\\d{9}$";

    public static final String MESSAGE = "Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0";

    private PhonePolicy() {
    }

    /**
     * Chuẩn hóa trước khi kiểm tra: bỏ khoảng trắng, dấu chấm, gạch ngang, ngoặc
     * (vd "093 335 44 46" thành "0933354446") và đổi đầu số +84 thành 0.
     * Chuỗi rỗng trả về null (không nhập số điện thoại).
     */
    public static String normalize(String phone) {
        if (phone == null) {
            return null;
        }
        String digits = phone.replaceAll("[\\s.\\-()]", "");
        if (digits.startsWith("+84")) {
            digits = "0" + digits.substring(3);
        }
        return digits.isEmpty() ? null : digits;
    }
}
