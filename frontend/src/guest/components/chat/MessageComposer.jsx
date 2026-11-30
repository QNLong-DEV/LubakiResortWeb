import React, { useMemo, useRef, useState } from 'react';
import { QUICK_GENERAL, WORKING_HOURS_TEXT, quickForBooking } from './chatConstants';

// Ô nhập tin: câu hỏi mẫu (khi hộp thoại còn trống), ô nhập và nút Gửi
const MessageComposer = ({ conversation, showQuick, onSend }) => {
    const [input, setInput] = useState('');
    const inputRef = useRef(null);
    const isBooking = conversation.bookingId != null;
    const quick = useMemo(
        () => (isBooking ? quickForBooking(conversation.bookingCode) : QUICK_GENERAL),
        [isBooking, conversation.bookingCode]
    );

    const submit = (e) => {
        e.preventDefault();
        const content = input.trim();
        if (!content) return;
        onSend(content);
        setInput('');
    };

    // Câu hỏi mẫu chỉ điền sẵn vào ô nhập, khách tự bấm Gửi
    const fillQuick = (text) => {
        setInput(text);
        inputRef.current?.focus();
    };

    return (
        <div className="cw-composer-wrap">
            {showQuick && (
                <div className="cw-quick">
                    {quick.map((text) => (
                        <button key={text} type="button" className="cw-chip" onClick={() => fillQuick(text)}>{text}</button>
                    ))}
                </div>
            )}
            <form className="cw-composer" onSubmit={submit}>
                <input
                    ref={inputRef}
                    type="text"
                    maxLength={2000}
                    placeholder={isBooking ? `Nhắn về đơn ${conversation.bookingCode}...` : 'Nhập tin nhắn...'}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    aria-label="Nội dung tin nhắn"
                />
                <button type="submit" className="cw-send" disabled={!input.trim()}>Gửi</button>
            </form>
            <p className="cw-hint">{WORKING_HOURS_TEXT}</p>
        </div>
    );
};

export default MessageComposer;
