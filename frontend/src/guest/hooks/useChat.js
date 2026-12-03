import { useCallback, useEffect, useRef, useState } from 'react';
import {
    fetchConversations,
    fetchMessages,
    markConversationRead,
    sendChatMessage,
    sendTimeChangeRequest,
} from '../api/chatApi';
import { getErrorMessage } from '../api/client';
import { chatTopics, onChatReconnect, subscribeTopic } from '../../shared/chatSocket';

const newClientId = () =>
    (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`);

// Khóa nhận diện một tin: tin đã lưu có id; tin đang gửi chỉ có clientMessageId
const keyOf = (message) => message.id ?? `tmp-${message.clientMessageId}`;

// Gộp tin mới vào danh sách: thay tin "đang gửi" cùng clientMessageId, bỏ tin trùng id, giữ thứ tự thời gian
const mergeMessage = (list, incoming) => {
    const withoutOld = list.filter((m) =>
        !(m.id != null && m.id === incoming.id)
        && !(m.id == null && incoming.clientMessageId && m.clientMessageId === incoming.clientMessageId));
    return [...withoutOld, { ...incoming, delivery: 'sent' }]
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt) || (a.id ?? Infinity) - (b.id ?? Infinity));
};

/**
 * Danh sách hộp thoại của khách. Tự cập nhật khi có tin mới ở bất kỳ hộp nào
 * (kênh /topic/customers/{accountId}) và tải lại khi kết nối lại sau khi rớt mạng.
 */
export const useConversations = (accountId) => {
    const [state, setState] = useState({ conversations: [], loading: true, error: '' });

    const load = useCallback(async () => {
        if (!accountId) return;
        try {
            const conversations = await fetchConversations(accountId);
            setState({ conversations, loading: false, error: '' });
        } catch (error) {
            setState((prev) => ({ ...prev, loading: false, error: getErrorMessage(error, 'Không tải được hộp thoại.') }));
        }
    }, [accountId]);

    // Thay một hộp thoại bằng bản mới backend gửi (tin cuối, số tin chưa đọc, trạng thái)
    const applyConversation = useCallback((conversation) => {
        if (!conversation) return;
        setState((prev) => ({
            ...prev,
            conversations: prev.conversations.some((c) => c.id === conversation.id)
                ? prev.conversations.map((c) => (c.id === conversation.id ? conversation : c))
                : [...prev.conversations, conversation],
        }));
    }, []);

    useEffect(() => {
        if (!accountId) return undefined;
        load();
        // Kênh này còn nhận thông báo đơn đổi trạng thái (type BOOKING_NOTIFICATION, không có conversation): bỏ qua
        const unsubscribe = subscribeTopic(chatTopics.customer(accountId), (event) => {
            if (event?.conversation) applyConversation(event.conversation);
        });
        const offReconnect = onChatReconnect(load);
        return () => {
            unsubscribe();
            offReconnect();
        };
    }, [accountId, load, applyConversation]);

    return { ...state, reload: load, applyConversation };
};

/**
 * Tin nhắn của một hộp thoại đang mở: tải lịch sử bằng REST, nhận tin mới qua kênh
 * /topic/conversations/{id}, gửi tin có trạng thái "đang gửi / gửi lỗi / gửi lại".
 */
export const useConversationMessages = (conversationId, accountId, onConversationChange) => {
    const [messages, setMessages] = useState([]);
    const [hasMore, setHasMore] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const onChangeRef = useRef(onConversationChange);
    onChangeRef.current = onConversationChange;

    const loadLatest = useCallback(async () => {
        if (!conversationId) return;
        try {
            const page = await fetchMessages(conversationId, accountId);
            // Giữ các tin đang gửi / gửi lỗi của trình duyệt, gộp với tin từ server
            setMessages((prev) => {
                const pending = prev.filter((m) => m.id == null);
                return pending.reduce(mergePending, page.messages.map((m) => ({ ...m, delivery: 'sent' })));
            });
            setHasMore(page.hasMore);
            setError('');
        } catch (err) {
            setError(getErrorMessage(err, 'Không tải được tin nhắn.'));
        } finally {
            setLoading(false);
        }
    }, [conversationId, accountId]);

    const loadOlder = useCallback(async () => {
        const oldest = messages.find((m) => m.id != null);
        if (!oldest) return;
        const page = await fetchMessages(conversationId, accountId, oldest.id);
        setMessages((prev) => [...page.messages.map((m) => ({ ...m, delivery: 'sent' })), ...prev]);
        setHasMore(page.hasMore);
    }, [messages, conversationId, accountId]);

    useEffect(() => {
        if (!conversationId) return undefined;
        setMessages([]);
        setLoading(true);
        loadLatest();

        const unsubscribe = subscribeTopic(chatTopics.conversation(conversationId), (event) => {
            if (event.type === 'MESSAGE' && event.message) {
                setMessages((prev) => mergeMessage(prev, event.message));
            }
            onChangeRef.current?.(event.conversation);
        });
        // Rớt mạng rồi kết nối lại: tải bù những tin đã đến trong lúc mất kết nối
        const offReconnect = onChatReconnect(loadLatest);
        return () => {
            unsubscribe();
            offReconnect();
        };
    }, [conversationId, loadLatest]);

    // Có tin của nhân viên chưa đọc trong hộp đang mở thì báo backend là đã đọc
    const hasUnreadStaff = messages.some((m) => m.id != null && !m.fromCustomer && !m.isRead);
    useEffect(() => {
        if (!conversationId || !hasUnreadStaff) return;
        markConversationRead(conversationId, accountId)
            .then((conversation) => {
                setMessages((prev) => prev.map((m) => (m.fromCustomer ? m : { ...m, isRead: true })));
                onChangeRef.current?.(conversation);
            })
            .catch(() => {});
    }, [conversationId, accountId, hasUnreadStaff]);

    const deliver = useCallback(async (draft) => {
        try {
            const saved = await sendChatMessage(conversationId, {
                accountId,
                content: draft.content,
                clientMessageId: draft.clientMessageId,
            });
            setMessages((prev) => mergeMessage(prev, saved));
        } catch (err) {
            setMessages((prev) => prev.map((m) => (
                m.clientMessageId === draft.clientMessageId && m.id == null
                    ? { ...m, delivery: 'failed', error: getErrorMessage(err, 'Gửi không thành công.') }
                    : m
            )));
        }
    }, [conversationId, accountId]);

    // Hiện tin ngay với trạng thái "đang gửi", rồi mới gọi API
    const send = useCallback((content) => {
        const draft = {
            id: null,
            clientMessageId: newClientId(),
            conversationId,
            type: 'TEXT',
            content,
            fromCustomer: true,
            isRead: false,
            createdAt: new Date().toISOString(),
            delivery: 'sending',
        };
        setMessages((prev) => [...prev, draft]);
        deliver(draft);
    }, [conversationId, deliver]);

    // Gửi lại dùng đúng clientMessageId cũ: nếu lần trước thực ra đã lưu, backend trả tin cũ chứ không lưu thêm
    const retry = useCallback((draft) => {
        setMessages((prev) => prev.map((m) => (keyOf(m) === keyOf(draft) ? { ...m, delivery: 'sending', error: '' } : m)));
        deliver(draft);
    }, [deliver]);

    const requestTimeChange = useCallback(async (body) => {
        const saved = await sendTimeChangeRequest(conversationId, { ...body, accountId, clientMessageId: newClientId() });
        setMessages((prev) => mergeMessage(prev, saved));
        return saved;
    }, [conversationId, accountId]);

    return { messages, hasMore, loading, error, send, retry, loadOlder, requestTimeChange, keyOf };
};

// Giữ tin đang gửi của trình duyệt nếu server chưa có tin cùng clientMessageId
const mergePending = (list, pending) =>
    list.some((m) => m.clientMessageId && m.clientMessageId === pending.clientMessageId)
        ? list
        : [...list, pending];
