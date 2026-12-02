import { useSyncExternalStore } from 'react';
import { Client } from '@stomp/stompjs';
import { getAccessToken } from './httpAuth';

/*
 * Kết nối WebSocket (STOMP) dùng chung cho cả trang: một kết nối cho mọi hộp thoại.
 *
 * - connectChat(accountId): mở kết nối, tự kết nối lại sau 3 giây nếu rớt mạng.
 * - subscribeTopic(topic, handler): đăng ký nhận tin của một kênh, trả về hàm hủy đăng ký.
 *   Kênh đã đăng ký được đăng ký lại tự động mỗi lần kết nối lại.
 * - onChatReconnect(fn): chạy fn mỗi lần kết nối lại (không chạy lần đầu) để tải bù tin bị lỡ.
 * - useChatStatus(): 'idle' | 'connecting' | 'connected' | 'disconnected' cho giao diện.
 *
 * Chỉ NHẬN tin qua socket; gửi tin đi qua REST (xem guest/api/chatApi.js).
 */

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api';
// http://localhost:8080/api -> ws://localhost:8080/ws/chat
const WS_URL = `${API_URL.replace(/^http/, 'ws').replace(/\/api\/?$/, '')}/ws/chat`;

let client = null;
let currentAccountId = null;
let hasConnectedOnce = false;

const topics = new Map(); // topic -> { handlers: Set<fn>, subscription }
const reconnectListeners = new Set();

let status = 'idle';
const statusListeners = new Set();
const setStatus = (next) => {
    status = next;
    statusListeners.forEach((listener) => listener());
};

const dispatch = (topic, frame) => {
    let event;
    try {
        event = JSON.parse(frame.body);
    } catch {
        return;
    }
    topics.get(topic)?.handlers.forEach((handler) => handler(event));
};

const subscribeOnServer = (topic, entry) => {
    entry.subscription = client.subscribe(topic, (frame) => dispatch(topic, frame));
};

export const connectChat = (accountId) => {
    const token = getAccessToken();
    if (!token) return;
    if (client && currentAccountId === accountId) return;
    disconnectChat();

    currentAccountId = accountId;
    hasConnectedOnce = false;
    client = new Client({
        brokerURL: WS_URL,
        connectHeaders: { Authorization: `Bearer ${token}` },
        reconnectDelay: 3000,
        heartbeatIncoming: 10000,
        heartbeatOutgoing: 10000,
    });

    client.onConnect = () => {
        setStatus('connected');
        // Đăng ký lại mọi kênh đang dùng (sau khi rớt mạng, server không còn nhớ các kênh cũ)
        topics.forEach((entry, topic) => subscribeOnServer(topic, entry));
        if (hasConnectedOnce) reconnectListeners.forEach((listener) => listener());
        hasConnectedOnce = true;
    };
    client.onWebSocketClose = () => {
        if (client) setStatus('disconnected');
    };
    client.onStompError = (frame) => {
        console.error('Lỗi WebSocket chat:', frame.headers.message);
    };

    setStatus('connecting');
    client.activate();
};

export const disconnectChat = () => {
    const old = client;
    client = null;
    currentAccountId = null;
    topics.forEach((entry) => {
        entry.subscription = null;
    });
    old?.deactivate();
    setStatus('idle');
};

export const subscribeTopic = (topic, handler) => {
    let entry = topics.get(topic);
    if (!entry) {
        entry = { handlers: new Set(), subscription: null };
        topics.set(topic, entry);
        if (client?.connected) subscribeOnServer(topic, entry);
    }
    entry.handlers.add(handler);

    return () => {
        entry.handlers.delete(handler);
        if (entry.handlers.size === 0) {
            entry.subscription?.unsubscribe();
            topics.delete(topic);
        }
    };
};

export const onChatReconnect = (listener) => {
    reconnectListeners.add(listener);
    return () => reconnectListeners.delete(listener);
};

export const useChatStatus = () =>
    useSyncExternalStore(
        (listener) => {
            statusListeners.add(listener);
            return () => statusListeners.delete(listener);
        },
        () => status
    );

export const chatTopics = {
    conversation: (conversationId) => `/topic/conversations/${conversationId}`,
    customer: (accountId) => `/topic/customers/${accountId}`,
    managerConversations: () => '/topic/manager/conversations',
};
