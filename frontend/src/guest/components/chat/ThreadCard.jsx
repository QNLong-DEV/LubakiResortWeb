import React from 'react';
import { roomsShort, roomsText, stayText } from './chatFormat';

// Một thẻ trong danh sách hộp thoại: tiêu đề, mã đơn, số tin chưa đọc, tin cuối
const ThreadCard = ({ conversation: c, onOpen }) => {
    const isBooking = c.bookingId != null;
    const preview = c.lastMessage
        ? `${c.lastMessageFromCustomer ? 'Bạn: ' : 'Nhân viên: '}${c.lastMessage}`
        : 'Chưa có tin nhắn. Bấm để bắt đầu trò chuyện.';

    return (
        <button type="button" className="cw-thread" onClick={() => onOpen(c.id)}>
            <div className="cw-thread-top">
                <strong title={isBooking ? roomsText(c) : undefined}>{isBooking ? roomsShort(c) : 'Tư vấn & hỗ trợ chung'}</strong>
                <span className="cw-thread-badges">
                    {c.unreadCount > 0 && <span className="cw-unread" aria-label={`${c.unreadCount} tin chưa đọc`}>{c.unreadCount}</span>}
                    <span className="cw-code">{isBooking ? `Đơn ${c.bookingCode}` : 'Hỏi đáp'}</span>
                </span>
            </div>
            {isBooking && <span className="cw-sub">{stayText(c)}</span>}
            {c.status === 'WAITING_FOR_REPLY' && c.lastMessage && <span className="cw-state waiting">Chờ nhân viên phản hồi</span>}
            <span className="cw-preview">{preview}</span>
        </button>
    );
};

export default ThreadCard;
