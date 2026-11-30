import React from 'react';
import { TIME_CHANGE_STATUS, TIME_RULES } from './chatConstants';
import { formatDate } from '../../utils/format';

// Thẻ hiển thị một yêu cầu đổi giờ trong luồng tin nhắn
const TimeChangeCard = ({ request }) => (
    <div className="cw-request">
        <span className="cw-request-tag">Yêu cầu đổi giờ</span>
        <strong>{TIME_RULES[request.type]?.label} lúc {request.time}</strong>
        <span>{request.roomLabel}</span>
        <span>Ngày: {formatDate(request.date)}</span>
        {request.reason && <span>Lý do: {request.reason}</span>}
        <span className={`cw-request-status ${request.status}`}>{TIME_CHANGE_STATUS[request.status]}</span>
    </div>
);

export default TimeChangeCard;
