import { useSyncExternalStore } from 'react';
import { fetchUnreadNotifications, markNotificationsRead } from '../api/notificationApi';
import { chatTopics, onChatReconnect, subscribeTopic } from '../../shared/chatSocket';

/*
 * SỐ THÔNG BÁO ĐƠN ĐỔI TRẠNG THÁI (huy hiệu trên Navbar, yêu cầu 8)
 * Kho dùng chung cho cả trang: Navbar đọc con số, trang lịch sử đặt phòng đánh dấu đã xem.
 *
 * - startNotifications(accountId): tải số chưa xem, nghe tin đẩy qua WebSocket
 *   (kênh /topic/customers/{id}, tin có type BOOKING_NOTIFICATION) và tải lại sau khi rớt mạng.
 * - muteNotifications(true): trang lịch sử đang mở thì kho không tự tăng số, trang tự xử lý tin mới.
 * - markAllNotificationsRead(): về 0 ngay trên giao diện rồi báo backend.
 */
export const NOTIFICATION_EVENT = 'BOOKING_NOTIFICATION';

const EMPTY = { count: 0, bookingIds: [] };
let state = EMPTY;
const listeners = new Set();
const setState = (next) => {
    state = next;
    listeners.forEach((listener) => listener());
};

let currentAccountId = null;
let muted = false;
let cleanups = [];

const load = async (accountId) => {
    if (muted) return;
    try {
        const data = await fetchUnreadNotifications(accountId);
        if (currentAccountId === accountId && !muted) setState({ count: data.count, bookingIds: data.bookingIds });
    } catch {
        // Lỗi mạng / hết phiên: giữ số cũ, lần sau tải lại
    }
};

export const stopNotifications = () => {
    cleanups.forEach((cleanup) => cleanup());
    cleanups = [];
    currentAccountId = null;
    setState(EMPTY);
};

export const startNotifications = (accountId) => {
    if (!accountId) {
        stopNotifications();
        return;
    }
    if (currentAccountId === accountId) return;
    stopNotifications();
    currentAccountId = accountId;
    load(accountId);
    cleanups = [
        subscribeTopic(chatTopics.customer(accountId), (event) => {
            if (event?.type === NOTIFICATION_EVENT) load(accountId);
        }),
        onChatReconnect(() => load(accountId)),
    ];
};

export const muteNotifications = (value) => {
    muted = value;
};

export const markAllNotificationsRead = async (accountId) => {
    setState(EMPTY);
    try {
        await markNotificationsRead(accountId);
    } catch {
        // Lần mở trang sau sẽ đánh dấu lại
    }
};

export const useBookingNotifications = () =>
    useSyncExternalStore(
        (listener) => {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
        () => state
    );
