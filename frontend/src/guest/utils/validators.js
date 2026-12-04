/*
 * QUY TẮC KIỂM TRA DỮ LIỆU KHÁCH NHẬP (dùng chung cho đăng ký, hồ sơ, đổi mật khẩu, sửa đơn).
 * Phải khớp với ràng buộc @Pattern / @Email ở các DTO backend để báo lỗi ngay trên trình duyệt,
 * backend vẫn kiểm tra lại lần nữa.
 */

// Số điện thoại Việt Nam: 10 chữ số, bắt đầu bằng 0 (UploadProfileRequest.phone)
export const PHONE_PATTERN = /^0\d{9}$/;

// Chuẩn hóa trước khi kiểm tra và gửi đi (giống PhonePolicy.normalize ở backend):
// bỏ khoảng trắng, dấu chấm, gạch ngang, ngoặc ("093 335 44 46" -> "0933354446"), đổi +84 thành 0
export const normalizePhone = (value) => {
    const digits = String(value ?? '').replace(/[\s.\-()]/g, '');
    return digits.startsWith('+84') ? `0${digits.slice(3)}` : digits;
};

// Email: có ký tự @ và dấu chấm sau @, không có khoảng trắng (kiểm tra sơ bộ, backend dùng @Email)
export const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

// Mật khẩu (PasswordPolicy.REGEX ở backend, tài liệu mục 2.3.2):
// 9–100 ký tự, có ít nhất 1 chữ thường, 1 chữ hoa, 1 chữ số, 1 ký tự đặc biệt
export const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{9,100}$/;

// Câu báo lỗi dùng chung để các màn hình nói giống nhau
export const PHONE_MESSAGE = 'Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0.';
export const EMAIL_MESSAGE = 'Email không đúng định dạng.';
export const PASSWORD_MESSAGE = 'Mật khẩu phải có từ 9 đến 100 ký tự, gồm chữ hoa, chữ thường, chữ số và ký tự đặc biệt.';
