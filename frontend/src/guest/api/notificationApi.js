import { api } from './client';

// Thông báo đơn đổi trạng thái (yêu cầu 8). Backend kiểm tra accountId khớp với tài khoản trong token.

// { count, bookingIds }: số đơn có thay đổi chưa xem và mã các đơn đó
export const fetchUnreadNotifications = async (accountId) => {
    const { data } = await api.get('/notifications/unread', { params: { accountId } });
    return data;
};

// Đánh dấu đã xem hết (khi khách mở trang lịch sử đặt phòng)
export const markNotificationsRead = async (accountId) => {
    await api.put('/notifications/read', null, { params: { accountId } });
};
