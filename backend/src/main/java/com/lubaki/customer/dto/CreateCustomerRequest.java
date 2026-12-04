package com.lubaki.customer.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Yêu cầu tạo nhanh tài khoản khách hàng tại quầy (POST /api/manager/customers). */
public record CreateCustomerRequest(
        @NotBlank(message = "Vui lòng nhập họ và tên khách hàng")
        @Size(max = 200, message = "Họ tên tối đa 200 ký tự") String fullName,
        @Size(max = 30, message = "Số điện thoại tối đa 30 ký tự") String phone,
        @Email(message = "Email không hợp lệ")
        @Size(max = 255, message = "Email tối đa 255 ký tự") String email
) {
}
