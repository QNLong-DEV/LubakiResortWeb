import React from 'react';

/*
 * ICON DÙNG CHUNG (SVG nét mảnh, kế thừa màu chữ qua currentColor nếu không truyền color).
 * Trước đây mỗi màn hình tự vẽ một bản giống hệt nhau.
 */

// Con mắt: nút ẩn/hiện mật khẩu (đăng nhập, đăng ký, đổi mật khẩu)
export const EyeIcon = ({ size = 18, color = '#d4c485' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" aria-hidden="true">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
    </svg>
);

// Ổ khóa: đánh dấu ô không cho sửa (giờ nhận/trả phòng ở trang sửa đơn, thông tin ở trang hủy đơn)
export const LockIcon = ({ size = 16, className }) => (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="4" y="11" width="16" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
);
