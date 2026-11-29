import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import GuestChat from './GuestChat';
import MemberChat from './MemberChat';
import { HIDDEN_PREFIXES } from './chatConstants';
import { useCurrentUser } from '../../utils/authStore';
import { connectChat, disconnectChat } from '../../../shared/chatSocket';
import '../../styles/ChatWidget.css';

/*
 * Hộp thoại hỗ trợ khách hàng (UC23) - điểm vào, gắn một lần trong App.tsx.
 *
 * Cấu trúc thư mục chat/:
 *   ChatWidget          quản lý kết nối WebSocket, ẩn ở trang không cần, chọn GuestChat / MemberChat
 *   GuestChat           khách chưa đăng nhập: lời mời đăng nhập
 *   MemberChat          khách thành viên: nút nổi (ChatFab), đầu cửa sổ (WidgetHeader), danh sách hoặc một hộp thoại
 *     ConversationList    danh sách hộp thoại (ThreadCard), tìm kiếm, nhóm đơn đã kết thúc
 *     ThreadView          một hộp thoại: ThreadHeader, MessageList (MessageBubble, TimeChangeCard),
 *                         MessageComposer, TimeChangeForm (TimeSelect24)
 *   chatConstants / chatFormat   hằng số và hàm định dạng dùng chung
 * Dữ liệu và thời gian thực: hooks/useChat.js, api/chatApi.js, shared/chatSocket.js.
 */
const ChatWidget = () => {
    const user = useCurrentUser();
    const { pathname } = useLocation();
    const hidden = pathname === '/' || HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix));

    // Mở / đóng kết nối WebSocket theo trạng thái đăng nhập
    useEffect(() => {
        if (user?.accountID && user.role === 'CUSTOMER') connectChat(user.accountID);
        else disconnectChat();
    }, [user?.accountID, user?.role]);

    if (hidden) return null;
    return user?.accountID ? <MemberChat accountId={user.accountID} /> : <GuestChat />;
};

export default ChatWidget;
