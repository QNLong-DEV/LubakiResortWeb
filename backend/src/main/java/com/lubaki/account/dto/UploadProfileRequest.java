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

    @Pattern(regexp = PhonePolicy.REGEX, message = PhonePolicy.MESSAGE)
    private String phone;

    @NotBlank(message = "Email không được để trống")
    @Email(message = "Email không đúng định dạng")
    @Size(max = 255, message = "Email tối đa 255 ký tự")
    private String email;

    @Past(message = "Ngày sinh phải ở trong quá khứ")
    private LocalDate dateBorn;

    private Gender gender;

    /** Nhận cả số có khoảng trắng / dấu chấm (vd "093 335 44 46"), chuẩn hóa rồi mới kiểm tra @Pattern */
    public void setPhone(String phone) {
        this.phone = PhonePolicy.normalize(phone);
    }
}
