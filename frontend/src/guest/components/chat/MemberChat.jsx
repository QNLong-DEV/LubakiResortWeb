import React, { useState } from 'react';
import ChatFab from './ChatFab';
import WidgetHeader from './WidgetHeader';
import ConversationList from './ConversationList';
import ThreadView from './ThreadView';
import { useConversations } from '../../hooks/useChat';
import { useChatStatus } from '../../../shared/chatSocket';

// Dòng trạng thái kết nối ở đầu cửa sổ; đã kết nối thì để trống
const CONNECTION_TEXT = {
    connected: '',
    connecting: 'Đang kết nối...',
    idle: 'Đang kết nối...',
    disconnected: 'Mất kết nối, đang kết nối lại...',
};

// Khách thành viên: nút nổi, danh sách hộp thoại, hoặc một hộp thoại đang mở
const MemberChat = ({ accountId }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [activeId, setActiveId] = useState(null);
    const connection = useChatStatus();
    const { conversations, loading, error, applyConversation, reload } = useConversations(accountId);

    const active = conversations.find((c) => c.id === activeId) ?? null;
    const general = conversations.find((c) => c.bookingId == null);
    const totalUnread = conversations.reduce((sum, c) => sum + (c.unreadCount ?? 0), 0);

    if (!isOpen) return <ChatFab unread={totalUnread} onClick={() => setIsOpen(true)} />;

    return (
        <section className="cw-widget" aria-label="Hộp thoại hỗ trợ khách hàng">
            <WidgetHeader
                subtitle={CONNECTION_TEXT[connection]}
                offline={connection === 'disconnected'}
                onClose={() => setIsOpen(false)}
            />

            {active ? (
                <ThreadView
                    key={active.id}
                    conversation={active}
                    accountId={accountId}
                    onBack={() => setActiveId(null)}
                    onOpenGeneral={() => setActiveId(general?.id ?? null)}
                    onConversationChange={applyConversation}
                />
            ) : (
                <ConversationList
                    conversations={conversations}
                    loading={loading}
                    error={error}
                    onReload={reload}
                    onOpen={setActiveId}
                />
            )}
        </section>
    );
};

export default MemberChat;
