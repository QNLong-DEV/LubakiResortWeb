import React from 'react';
import TimeChangeCard from './TimeChangeCard';
import { formatTime } from '../../utils/format';

// Một tin nhắn: bong bóng chữ hoặc thẻ yêu cầu đổi giờ, kèm trạng thái "đang gửi / đã gửi / gửi lỗi"
const MessageBubble = ({ msg, onRetry, isLatestSent }) => (
    <div className={`cw-bubble-wrap ${msg.fromCustomer ? 'customer' : 'staff'}`}>
        <span className="cw-sender">{msg.fromCustomer ? 'Bạn' : msg.senderName} · {formatTime(msg.createdAt)}</span>

        {msg.type === 'TIME_CHANGE' && msg.timeChange
            ? <TimeChangeCard request={msg.timeChange} />
            : <div className="cw-bubble">{msg.content}</div>}

        {msg.fromCustomer && msg.delivery === 'sending' && <span className="cw-delivery">Đang gửi...</span>}
        {msg.fromCustomer && isLatestSent && <span className="cw-delivery">✓ Đã gửi</span>}
        {msg.fromCustomer && msg.delivery === 'failed' && (
            <span className="cw-delivery failed">
                {msg.error || 'Gửi không thành công'} · <button type="button" onClick={() => onRetry(msg)}>Gửi lại</button>
            </span>
        )}
    </div>
);

export default MessageBubble;
