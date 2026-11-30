import React from 'react';
import { roomsShort, roomsText, stayText } from './chatFormat';

// Thanh tiêu đề khi mở một hộp thoại: nút quay lại, tên hộp thoại, nút Đổi giờ (chỉ hộp của đơn còn hiệu lực)
const ThreadHeader = ({ conversation, showTimeForm, onBack, onToggleTimeForm }) => {
    const isBooking = conversation.bookingId != null;

    return (
        <div className="cw-thread-bar">
            <button type="button" className="cw-back" aria-label="Quay lại danh sách hộp thoại" onClick={onBack}>←</button>
            <div className="cw-thread-title">
                <strong title={isBooking ? roomsText(conversation) : undefined}>
                    {isBooking ? `Đơn ${conversation.bookingCode} · ${roomsShort(conversation)}` : 'Tư vấn & hỗ trợ chung'}
                </strong>
                <span>{isBooking ? stayText(conversation) : 'Hỏi về phòng, dịch vụ, chính sách'}</span>
            </div>
            {isBooking && conversation.active && (
                <button type="button" className="cw-time-btn" onClick={onToggleTimeForm}>
                    {showTimeForm ? 'Đóng' : 'Đổi giờ'}
                </button>
            )}
        </div>
    );
};

export default ThreadHeader;
