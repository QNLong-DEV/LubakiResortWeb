// Hằng số dùng chung cho hộp thoại hỗ trợ khách hàng (UC23)

// Ẩn nút chat ở trang quản lý, đăng nhập / đăng ký và trang mockup
export const HIDDEN_PREFIXES = ['/manager', '/login', '/signup', '/mockup'];

export const WORKING_HOURS_TEXT = 'Nhân viên phản hồi trong giờ làm việc 7:00 – 22:00.';

// Khung giờ nhận yêu cầu đổi giờ, khớp với backend (CustomerChatServiceImpl). Giờ tiêu chuẩn: nhận 14:00, trả 12:00
export const TIME_RULES = {
    EARLY_CHECKIN: { min: '06:00', max: '13:30', label: 'Nhận phòng sớm', default: '11:00' },
    LATE_CHECKOUT: { min: '12:30', max: '18:00', label: 'Trả phòng muộn', default: '15:00' },
};

export const TIME_CHANGE_STATUS = {
    PENDING: 'Đang chờ nhân viên duyệt',
    APPROVED: 'Đã xác nhận',
    DECLINED: 'Chưa thể hỗ trợ',
};

// Ô chọn giờ theo định dạng 24 giờ
export const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
export const MINUTES = ['00', '15', '30', '45'];

// Câu hỏi mẫu: bấm vào chỉ điền sẵn vào ô nhập, khách tự bấm Gửi
export const QUICK_GENERAL = ['Cho mình hỏi giá phòng cuối tuần?', 'Resort có đưa đón sân bay không?', 'Mình muốn hỏi về voucher'];
export const quickForBooking = (code) => [`Mình muốn thêm dịch vụ cho đơn ${code}`, 'Cần chuẩn bị gì khi nhận phòng?', 'Mình muốn hỏi về hóa đơn'];
