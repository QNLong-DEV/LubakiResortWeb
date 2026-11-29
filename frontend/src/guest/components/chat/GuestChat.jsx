import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ChatFab from './ChatFab';
import WidgetHeader from './WidgetHeader';

// Khách chưa đăng nhập: chỉ hiện lời mời đăng nhập (nhân viên chỉ hỗ trợ khách thành viên)
const GuestChat = () => {
    const [isOpen, setIsOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    if (!isOpen) return <ChatFab onClick={() => setIsOpen(true)} />;

    return (
        <section className="cw-widget" aria-label="Hộp thoại hỗ trợ">
            <WidgetHeader subtitle="Nhân viên hỗ trợ 7:00 – 22:00" onClose={() => setIsOpen(false)} />
            <div className="cw-body cw-center">
                <div className="cw-system-card">
                    <strong>Đăng nhập để nhắn tin với nhân viên</strong>
                    <span>Bạn sẽ có hộp thoại riêng cho từng đơn đặt phòng và được trao đổi trực tiếp với nhân viên Lubaki.</span>
                    <button type="button" className="cw-btn-gold" onClick={() => navigate('/login', { state: { from: location } })}>
                        Đăng nhập
                    </button>
                </div>
            </div>
        </section>
    );
};

export default GuestChat;
