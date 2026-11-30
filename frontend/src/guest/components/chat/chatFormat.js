import { formatDate } from '../../utils/format';
import { bookingStatusLabels } from '../../utils/bookingFormat';

// Hàm định dạng riêng cho hộp thoại hỗ trợ khách hàng (định dạng ngày/giờ chung nằm ở utils/format.js)

// Tên đầy đủ các phòng của đơn, dùng khi rê chuột và khi tìm kiếm
export const roomsText = (conversation) => conversation.rooms.map((r) => r.label).join(', ');

// Tiêu đề ngắn: chỉ số phòng ("Phòng 107, Phòng 209")
export const roomsShort = (conversation) => conversation.rooms.map((r) => r.label.split(' · ')[0]).join(', ');

export const bookingStatusText = (status) => bookingStatusLabels[status] ?? status;

// "05/12/2026 – 07/12/2026 · Đã xác nhận"
export const stayText = (conversation) =>
    `${formatDate(conversation.checkIn)} – ${formatDate(conversation.checkOut)} · ${bookingStatusText(conversation.bookingStatus)}`;
