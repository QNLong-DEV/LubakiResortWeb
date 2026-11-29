import { bookingStatusLabels } from '../../utils/orderStore';

// Hàm định dạng hiển thị cho hộp thoại hỗ trợ khách hàng

// "2026-12-05" hoặc "2026-12-05T10:00:00" -> "05/12/2026"
export const formatDate = (value) => (value ? value.slice(0, 10).split('-').reverse().join('/') : '');

export const formatTime = (value) => new Date(value).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

// Tên đầy đủ các phòng của đơn, dùng khi rê chuột và khi tìm kiếm
export const roomsText = (conversation) => conversation.rooms.map((r) => r.label).join(', ');

// Tiêu đề ngắn: chỉ số phòng ("Phòng 107, Phòng 209")
export const roomsShort = (conversation) => conversation.rooms.map((r) => r.label.split(' · ')[0]).join(', ');

export const bookingStatusText = (status) => bookingStatusLabels[status] ?? status;

// "05/12/2026 – 07/12/2026 · Đã xác nhận"
export const stayText = (conversation) =>
    `${formatDate(conversation.checkIn)} – ${formatDate(conversation.checkOut)} · ${bookingStatusText(conversation.bookingStatus)}`;
