import React, { useState } from 'react';
import ThreadHeader from './ThreadHeader';
import MessageList from './MessageList';
import MessageComposer from './MessageComposer';
import TimeChangeForm from './TimeChangeForm';
import { useConversationMessages } from '../../hooks/useChat';

// Một hộp thoại đang mở: ghép thanh tiêu đề, danh sách tin, form đổi giờ và ô nhập
const ThreadView = ({ conversation, accountId, onBack, onOpenGeneral, onConversationChange }) => {
    const { messages, hasMore, loading, error, send, retry, loadOlder, requestTimeChange, keyOf } =
        useConversationMessages(conversation.id, accountId, onConversationChange);
    const [showTimeForm, setShowTimeForm] = useState(false);

    const submitTimeChange = async (body) => {
        await requestTimeChange(body);
        setShowTimeForm(false);
    };

    return (
        <>
            <ThreadHeader
                conversation={conversation}
                showTimeForm={showTimeForm}
                onBack={onBack}
                onToggleTimeForm={() => setShowTimeForm((v) => !v)}
            />

            <MessageList
                conversation={conversation}
                messages={messages}
                hasMore={hasMore}
                loading={loading}
                error={error}
                keyOf={keyOf}
                onLoadOlder={loadOlder}
                onRetry={retry}
                scrollKey={showTimeForm}
            />

            {showTimeForm && (
                <TimeChangeForm conversation={conversation} onCancel={() => setShowTimeForm(false)} onSubmit={submitTimeChange} />
            )}

            {!showTimeForm && (conversation.active ? (
                <MessageComposer conversation={conversation} showQuick={messages.length === 0} onSend={send} />
            ) : (
                <div className="cw-ended-note">
                    Đơn này đã kết thúc nên hộp thoại chỉ để xem lại.
                    <button type="button" className="cw-chip" onClick={onOpenGeneral}>Nhắn ở Trao đổi chung</button>
                </div>
            ))}
        </>
    );
};

export default ThreadView;
