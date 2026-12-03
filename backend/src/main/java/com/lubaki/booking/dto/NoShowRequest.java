package com.lubaki.booking.dto;

import jakarta.validation.constraints.Size;

/**
 * cancelledBy: ID tài khoản quản lý ghi nhận (không bắt buộc). Phân hệ quản lý chưa có đăng nhập
 * (hạng mục K1) nên khi không truyền, backend ghi nhận theo tài khoản quản lý đang hoạt động đầu tiên.
 */
public record NoShowRequest(
        Integer cancelledBy,
        @Size(max = 500) String note
) {}
