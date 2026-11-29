import { api } from './client';

// Chat phía khách (UC23). Gửi dữ liệu bằng REST; tin mới đến qua WebSocket (shared/chatSocket.js).

// Danh sách hộp thoại: Trao đổi chung + mỗi đơn một hộp (backend tự tạo hộp còn thiếu)
export const fetchConversations = async (accountId) => {
    const { data } = await api.get('/conversations', { params: { accountId } });
    return data;
};

// Lịch sử tin nhắn, mỗi trang 30 tin. beforeId để tải tin cũ hơn
export const fetchMessages = async (conversationId, accountId, beforeId) => {
    const { data } = await api.get(`/conversations/${conversationId}/messages`, {
        params: { accountId, beforeId: beforeId ?? undefined },
    });
    return data; // { messages, hasMore }
};

// clientMessageId giữ nguyên khi bấm "Gửi lại" để backend không lưu trùng
export const sendChatMessage = async (conversationId, { accountId, content, clientMessageId }) => {
    const { data } = await api.post(`/conversations/${conversationId}/messages`, { accountId, content, clientMessageId });
    return data;
};

export const markConversationRead = async (conversationId, accountId) => {
    const { data } = await api.put(`/conversations/${conversationId}/read`, null, { params: { accountId } });
    return data;
};

// body: { accountId, bookingDetailId, type: EARLY_CHECKIN | LATE_CHECKOUT, requestedTime: 'HH:mm', reason, clientMessageId }
export const sendTimeChangeRequest = async (conversationId, body) => {
    const { data } = await api.post(`/conversations/${conversationId}/time-change-requests`, body);
    return data;
};
