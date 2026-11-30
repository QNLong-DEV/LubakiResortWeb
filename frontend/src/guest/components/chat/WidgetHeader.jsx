import React from 'react';

// Đầu cửa sổ chat: tên, trạng thái kết nối, nút thu gọn
const WidgetHeader = ({ subtitle, offline = false, onClose }) => (
    <div className="cw-header">
        <div className="cw-identity">
            <div className="cw-avatar">LR</div>
            <div>
                <h3>Hỗ trợ Lubaki</h3>
                <span><i className={`cw-dot ${offline ? 'offline' : ''}`} />{subtitle}</span>
            </div>
        </div>
        <button type="button" className="cw-close" onClick={onClose} aria-label="Thu gọn hộp thoại">✕</button>
    </div>
);

export default WidgetHeader;
