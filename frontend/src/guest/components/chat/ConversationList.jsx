import React, { useMemo, useState } from 'react';
import ThreadCard from './ThreadCard';
import { roomsText } from './chatFormat';
import { formatDate } from '../../utils/format';

// Chia hộp thoại thành 3 nhóm: Trao đổi chung, đơn còn hiệu lực (ngày nhận gần nhất trước), đơn đã kết thúc
const groupConversations = (conversations, keyword) => {
    const matches = (c) => !keyword || [c.bookingCode, roomsText(c), formatDate(c.checkIn)].join(' ').toLowerCase().includes(keyword);
    const bookingThreads = conversations.filter((c) => c.bookingId != null && matches(c));
    return {
        general: conversations.find((c) => c.bookingId == null),
        active: bookingThreads.filter((c) => c.active).sort((a, b) => (a.checkIn ?? '').localeCompare(b.checkIn ?? '')),
        ended: bookingThreads.filter((c) => !c.active).sort((a, b) => (b.checkIn ?? '').localeCompare(a.checkIn ?? '')),
    };
};

// Danh sách hộp thoại nhỏ: Trao đổi chung + mỗi đơn một hộp, có ô tìm kiếm
const ConversationList = ({ conversations, loading, error, onReload, onOpen }) => {
    const [search, setSearch] = useState('');
    const [showEnded, setShowEnded] = useState(false);

    const keyword = search.trim().toLowerCase();
    const { general, active, ended } = useMemo(() => groupConversations(conversations, keyword), [conversations, keyword]);

    if (loading) {
        return <div className="cw-body cw-thread-list"><p className="cw-muted">Đang tải hộp thoại...</p></div>;
    }
    if (error) {
        return (
            <div className="cw-body cw-thread-list">
                <p className="cw-error">{error} <button type="button" className="cw-link" onClick={onReload}>Thử lại</button></p>
            </div>
        );
    }

    return (
        <div className="cw-body cw-thread-list">
            <p className="cw-section-title">Trao đổi chung</p>
            {general && <ThreadCard conversation={general} onOpen={onOpen} />}

            <p className="cw-section-title">Hộp thoại theo đơn đặt phòng</p>
            <input
                type="search"
                className="cw-search"
                placeholder="Tìm theo mã đơn (#23), tên phòng hoặc ngày..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Tìm hộp thoại theo đơn"
            />
            {active.length > 0
                ? active.map((c) => <ThreadCard key={c.id} conversation={c} onOpen={onOpen} />)
                : <p className="cw-muted cw-center-text">{keyword ? 'Không có đơn phù hợp.' : 'Bạn chưa có đơn đặt phòng còn hiệu lực.'}</p>}

            {ended.length > 0 && (
                <>
                    <button type="button" className="cw-ended-toggle" aria-expanded={showEnded} onClick={() => setShowEnded((v) => !v)}>
                        {showEnded ? '▾' : '▸'} Đơn đã kết thúc ({ended.length})
                    </button>
                    {showEnded && ended.map((c) => <ThreadCard key={c.id} conversation={c} onOpen={onOpen} />)}
                </>
            )}
        </div>
    );
};

export default ConversationList;
