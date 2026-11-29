import React from 'react';

// Nút nổi "Hỗ trợ Lubaki" ở góc phải, kèm số tin chưa đọc
const ChatFab = ({ unread = 0, onClick }) => (
    <button type="button" className="cw-fab" onClick={onClick}>
        Hỗ trợ Lubaki
        {unread > 0 && <span className="cw-fab-badge" aria-label={`${unread} tin chưa đọc`}>{unread}</span>}
    </button>
);

export default ChatFab;
