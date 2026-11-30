/*
 * CÁC HÀM ĐỊNH DẠNG DÙNG CHUNG cho toàn bộ trang khách hàng.
 * Trước đây mỗi file tự viết một bản (formatDate có 4 bản), giờ gom về đây để hiển thị thống nhất.
 */

// Tiền: 1500000 -> "1.500.000đ". Nhận cả số lẫn chuỗi (backend trả BigDecimal dạng chuỗi/số)
export const formatPrice = (value) => `${Number(value).toLocaleString('vi-VN')}đ`;

// Ngày: "2026-12-05" hoặc "2026-12-05T10:00:00" -> "05/12/2026".
// Chỉ cắt chuỗi, KHÔNG đổi qua new Date() để tránh lệch múi giờ (UTC có thể lùi về hôm trước)
export const formatDate = (value) => (value ? value.slice(0, 10).split('-').reverse().join('/') : '');

// Ngày giờ: "2026-12-05T10:30:00" -> "05/12/2026, 10:30"
export const formatDateTime = (value) =>
    value ? new Date(value).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }) : '';

// Giờ: "2026-12-05T10:30:00" -> "10:30"
export const formatTime = (value) =>
    value ? new Date(value).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '';
