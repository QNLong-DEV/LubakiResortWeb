import { api } from './client';

// Đánh giá phòng (UC24 viết, UC25 lịch sử, UC26 sửa). Chưa có JWT nên gửi kèm accountId.

// Đánh giá của một phòng: { average, total, distribution: {5: n, ...1: n}, reviews, page, hasMore }
export const fetchRoomReviews = async (roomId, { stars, page = 0 } = {}) => {
    const { data } = await api.get(`/rooms/${roomId}/reviews`, { params: { stars: stars ?? undefined, page } });
    return data;
};

// Lịch sử đánh giá của tôi, mới nhất trước
export const fetchMyReviews = async (accountId) => {
    const { data } = await api.get('/reviews/me', { params: { accountId } });
    return data;
};

// Phòng thuộc đơn đã trả phòng mà tôi chưa đánh giá
export const fetchPendingReviews = async (accountId) => {
    const { data } = await api.get('/reviews/pending', { params: { accountId } });
    return data;
};

// { accountId, bookingDetailId, rating (1-5), comment (tối đa 1000 ký tự) }
export const createReview = async (body) => {
    const { data } = await api.post('/reviews', body);
    return data;
};

// { accountId, rating, comment } - backend lưu lịch sử mỗi lần sửa
export const updateReview = async (reviewId, body) => {
    const { data } = await api.put(`/reviews/${reviewId}`, body);
    return data;
};

// UC27: xóa đánh giá của mình; phòng quay lại danh sách chờ đánh giá
export const deleteReview = async (reviewId, accountId) => {
    await api.delete(`/reviews/${reviewId}`, { params: { accountId } });
};
