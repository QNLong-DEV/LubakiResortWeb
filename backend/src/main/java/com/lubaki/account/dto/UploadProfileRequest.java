package com.lubaki.account.dto;

import com.lubaki.account.enums.Gender;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class UploadProfileRequest {
    /** Tên đăng nhập mới; để trống (null) thì giữ nguyên tên cũ */
    @Size(max = 100, message = "Tên đăng nhập tối đa 100 ký tự")
    private String userName;

    @NotBlank(message = "Họ không được trống")
    @Size(max = 100, message = "Họ tối đa 100 ký tự")
    private String firstName;

    @NotBlank(message = "Tên không được để trống")
    @Size(max = 100, message = "Tên tối đa 100 ký tự")
    private String lastName;

    @Pattern(regexp = "^0\\d{9}$", message = "Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0")
    private String phone;

    @NotBlank(message = "Email không được để trống")
    @Email(message = "Email không đúng định dạng")
    @Size(max = 255, message = "Email tối đa 255 ký tự")
    private String email;

    @Past(message = "Ngày sinh phải ở trong quá khứ")
    private LocalDate dateBorn;

    private Gender gender;
}
