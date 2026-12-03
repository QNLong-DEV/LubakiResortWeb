import React, { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import { WORKING_HOURS_TEXT } from './chatConstants';

// Vùng tin nhắn: nút xem tin cũ, lời chào khi chưa có tin, tự cuộn xuống tin mới nhất
const MessageList = ({ conversation, messages, hasMore, loading, error, keyOf, onLoadOlder, onRetry, scrollKey }) => {
    const endRef = useRef(null);
    const isBooking = conversation.bookingId != null;

    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, [messages.length, scrollKey]);

    const lastSentCustomerKey = (() => {
        for (let i = messages.length - 1; i >= 0; i -= 1) {
            const msg = messages[i];
            if (msg.fromCustomer && msg.delivery !== 'sending' && msg.delivery !== 'failed') {
                return keyOf(msg);
            }
        }
        return null;
    })();

    return (
        <div className="cw-body cw-messages" aria-live="polite">
            {hasMore && <button type="button" className="cw-load-older" onClick={onLoadOlder}>Xem tin cũ hơn</button>}
            {loading && <p className="cw-muted">Đang tải tin nhắn...</p>}
            {error && <p className="cw-error">{error}</p>}
            {!loading && messages.length === 0 && (
                <div className="cw-system-line">
                    {isBooking
                        ? `Đây là hộp thoại riêng của đơn ${conversation.bookingCode}. Nhân viên sẽ trả lời bạn tại đây.`
                        : `Bạn cần hỗ trợ gì? ${WORKING_HOURS_TEXT}`}
                </div>
            )}
            {messages.map((msg) => (
                <MessageBubble
                    key={keyOf(msg)}
                    msg={msg}
                    onRetry={onRetry}
                    isLatestSent={keyOf(msg) === lastSentCustomerKey}
                />
            ))}
            <div ref={endRef} />
        </div>
    );
};

export default MessageList;
