import React, { useState } from 'react';
import './NotificationMockupPage.css';

/*
 * MOCKUP - Thông báo trạng thái đơn đặt phòng (route /mockup/notifications).
 * 1. Chuông thông báo trên Navbar + danh sách thông báo
 * 2. Hộp thoại (modal) hiện ngay khi trạng thái đơn đổi: hết hạn, bị từ chối, đã xác nhận...
 * 3. Toast nhỏ góc màn hình cho thông báo ít quan trọng
 * Dữ liệu dưới đây là minh họa.
 */

const ICONS = {
    clock: <path d="M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />,
    x: <path d="M15 9l-6 6m0-6 6 6M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />,
    check: <path d="m8 12 3 3 5-6M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />,
    ban: <path d="M5.6 5.6l12.8 12.8M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />,
    edit: <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />,
    star: <path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.8 6.6 19.5l1.2-6-4.5-4.2 6.1-.7Z" />,
};

const Icon = ({ name, size = 22 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {ICONS[name]}
    </svg>
);

// Mỗi loại thông báo: màu, icon, tiêu đề, nội dung, nút hành động
const KINDS = {
    BOOKING_EXPIRED: {
        tone: 'warning', icon: 'clock', label: 'Hết hạn thanh toán',
        title: 'Đơn #128 đã hết hạn giữ phòng',
        body: 'Hệ thống không nhận được thanh toán trong 15 phút nên phòng đã được mở lại cho khách khác. Lượt dùng voucher (nếu có) đã được trả lại.',
        facts: [['Phòng', '203 · Deluxe Hướng Biển'], ['Lưu trú', '05/12 → 07/12/2026 (2 đêm)'], ['Hết hạn lúc', '14:32 30/11/2026']],
        actions: [['primary', 'Đặt lại phòng này'], ['ghost', 'Xem chi tiết đơn']],
    },
    BOOKING_REJECTED: {
        tone: 'danger', icon: 'x', label: 'Bị từ chối',
        title: 'Đơn #127 đã bị từ chối',
        body: 'Lubaki rất tiếc không thể xác nhận đơn đặt phòng của bạn. Nếu bạn đã chuyển khoản, bộ phận kế toán sẽ hoàn lại 100% trong 5–10 ngày làm việc.',
        reason: 'Giao dịch chuyển khoản không khớp số tiền của đơn.',
        facts: [['Phòng', '301 · Suite Gia Đình'], ['Lưu trú', '10/12 → 12/12/2026 (2 đêm)'], ['Số tiền hoàn', '4.200.000 ₫']],
        actions: [['primary', 'Nhắn tin hỗ trợ'], ['ghost', 'Xem chi tiết đơn']],
    },
    BOOKING_CONFIRMED: {
        tone: 'success', icon: 'check', label: 'Đã xác nhận',
        title: 'Đơn #126 đã được xác nhận',
        body: 'Lubaki đã nhận được thanh toán. Phòng của bạn đã được giữ chắc chắn, hẹn gặp bạn lúc 14:00 ngày nhận phòng.',
        facts: [['Phòng', '105 · Standard Hướng Vườn'], ['Lưu trú', '20/12 → 22/12/2026 (2 đêm)'], ['Đã thanh toán', '2.400.000 ₫']],
        actions: [['primary', 'Xem chi tiết đơn'], ['ghost', 'Đóng']],
    },
    BOOKING_CANCELLED: {
        tone: 'muted', icon: 'ban', label: 'Đã hủy',
        title: 'Đơn #125 đã được hủy',
        body: 'Yêu cầu hủy của bạn đã được ghi nhận. Tiền hoàn sẽ được chuyển về tài khoản đã thanh toán trong 5–10 ngày.',
        facts: [['Phí hủy', '600.000 ₫ (hủy trước 3–6 ngày)'], ['Số tiền hoàn', '1.800.000 ₫']],
        actions: [['primary', 'Xem chi tiết đơn'], ['ghost', 'Đóng']],
    },
    BOOKING_MODIFIED: {
        tone: 'gold', icon: 'edit', label: 'Đã cập nhật',
        title: 'Đơn #124 đã được cập nhật',
        body: 'Thông tin đơn đã thay đổi theo yêu cầu của bạn. Phần chênh lệch sẽ được thanh toán tại quầy lễ tân khi nhận phòng.',
        facts: [['Lưu trú mới', '02/12 → 03/12/2026'], ['Chênh lệch', '+350.000 ₫ (trả thêm)']],
        actions: [['primary', 'Xem chi tiết đơn'], ['ghost', 'Đóng']],
    },
    BOOKING_CHECKED_OUT: {
        tone: 'gold', icon: 'star', label: 'Đã trả phòng',
        title: 'Cảm ơn bạn đã lưu trú tại Lubaki',
        body: 'Đơn #120 đã hoàn tất. Hãy dành một phút đánh giá phòng để giúp Lubaki phục vụ tốt hơn.',
        facts: [['Phòng', '402 · Deluxe Hướng Biển']],
        actions: [['primary', 'Đánh giá ngay'], ['ghost', 'Để sau']],
    },
};

const FEED = [
    { kind: 'BOOKING_EXPIRED', time: '2 phút trước', unread: true },
    { kind: 'BOOKING_REJECTED', time: '1 giờ trước', unread: true },
    { kind: 'BOOKING_CONFIRMED', time: 'Hôm qua 09:15', unread: true },
    { kind: 'BOOKING_MODIFIED', time: '28/11 16:40', unread: false },
    { kind: 'BOOKING_CANCELLED', time: '25/11 10:02', unread: false },
    { kind: 'BOOKING_CHECKED_OUT', time: '20/11 12:05', unread: false },
];

const StatusDialog = ({ kind, onClose }) => {
    const n = KINDS[kind];
    return (
        <div className="nm-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
            <div className={`nm-dialog tone-${n.tone}`} role="dialog" aria-modal="true">
                <button type="button" className="nm-dialog-close" onClick={onClose} aria-label="Đóng">×</button>
                <div className="nm-dialog-icon"><Icon name={n.icon} size={30} /></div>
                <span className="nm-dialog-chip">{n.label}</span>
                <h2 className="nm-dialog-title">{n.title}</h2>
                <p className="nm-dialog-body">{n.body}</p>
                {n.reason && (
                    <div className="nm-dialog-reason">
                        <strong>Lý do từ nhân viên:</strong> {n.reason}
                    </div>
                )}
                <dl className="nm-dialog-facts">
                    {n.facts.map(([k, v]) => (
                        <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
                    ))}
                </dl>
                <div className="nm-dialog-actions">
                    {n.actions.map(([style, text]) => (
                        <button key={text} type="button" className={`nm-btn nm-btn-${style}`} onClick={onClose}>{text}</button>
                    ))}
                </div>
            </div>
        </div>
    );
};

const NotificationMockupPage = () => {
    const [dialog, setDialog] = useState('BOOKING_EXPIRED');
    const [bellOpen, setBellOpen] = useState(true);
    const [feed, setFeed] = useState(FEED);
    const unread = feed.filter((item) => item.unread).length;

    const openItem = (index) => {
        setFeed((prev) => prev.map((item, i) => (i === index ? { ...item, unread: false } : item)));
        setDialog(feed[index].kind);
    };

    return (
        <div className="nm-page">
            {/* Navbar giả để thấy vị trí chuông */}
            <header className="nm-nav">
                <span className="nm-logo">Lubaki</span>
                <nav className="nm-links">
                    <span>Trang chủ</span><span>Phòng</span><span>Lịch sử đặt phòng</span><span>Giỏ hàng</span>
                </nav>
                <div className="nm-bell-wrap">
                    <button type="button" className={`nm-bell ${bellOpen ? 'is-open' : ''}`} onClick={() => setBellOpen((v) => !v)}
                        aria-label={`Thông báo, ${unread} chưa đọc`}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                        </svg>
                        {unread > 0 && <span className="nm-badge">{unread}</span>}
                    </button>

                    {bellOpen && (
                        <div className="nm-panel">
                            <div className="nm-panel-head">
                                <strong>Thông báo</strong>
                                <button type="button" onClick={() => setFeed((prev) => prev.map((i) => ({ ...i, unread: false })))}>
                                    Đánh dấu đã đọc tất cả
                                </button>
                            </div>
                            <ul className="nm-feed">
                                {feed.map((item, index) => {
                                    const n = KINDS[item.kind];
                                    return (
                                        <li key={item.kind}>
                                            <button type="button" className={`nm-feed-item tone-${n.tone} ${item.unread ? 'is-unread' : ''}`}
                                                onClick={() => openItem(index)}>
                                                <span className="nm-feed-icon"><Icon name={n.icon} size={18} /></span>
                                                <span className="nm-feed-text">
                                                    <strong>{n.title}</strong>
                                                    <span>{n.body}</span>
                                                    <small>{item.time}</small>
                                                </span>
                                                {item.unread && <span className="nm-dot" aria-label="Chưa đọc" />}
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                            <div className="nm-panel-foot">Xem tất cả thông báo</div>
                        </div>
                    )}
                </div>
            </header>

            <main className="nm-main">
                <h1>Mockup: Thông báo trạng thái đơn đặt phòng</h1>
                <p className="nm-note">
                    Bấm từng nút để xem hộp thoại của mỗi trạng thái. Hộp thoại tự bật lên khi trạng thái đơn thay đổi
                    (đẩy qua WebSocket) hoặc lần đăng nhập kế tiếp nếu khách chưa xem. Chuông bên phải lưu lại toàn bộ lịch sử.
                </p>

                <div className="nm-switch">
                    {Object.entries(KINDS).map(([key, n]) => (
                        <button key={key} type="button" className={`nm-switch-btn tone-${n.tone} ${dialog === key ? 'is-active' : ''}`}
                            onClick={() => setDialog(key)}>
                            <Icon name={n.icon} size={16} /> {n.label}
                        </button>
                    ))}
                </div>

                <section className="nm-legend">
                    <h2>Loại hiển thị</h2>
                    <ul>
                        <li><b>Hộp thoại (modal):</b> Hết hạn, Bị từ chối, Đã xác nhận, Trả phòng (mời đánh giá) — cần khách chú ý.</li>
                        <li><b>Toast góc màn hình:</b> Đã cập nhật, Đã hủy — khách vừa tự thao tác nên chỉ cần báo nhẹ.</li>
                        <li><b>Chuông:</b> lưu mọi thông báo, chấm vàng là chưa đọc, bấm để mở lại hộp thoại.</li>
                    </ul>
                </section>
            </main>

            {/* Toast minh họa */}
            <div className="nm-toast tone-gold" role="status">
                <span className="nm-feed-icon"><Icon name="edit" size={18} /></span>
                <div>
                    <strong>Đơn #124 đã được cập nhật</strong>
                    <span>Chênh lệch +350.000 ₫ thanh toán tại quầy.</span>
                </div>
                <button type="button" aria-label="Đóng">×</button>
            </div>

            {dialog && <StatusDialog kind={dialog} onClose={() => setDialog(null)} />}
        </div>
    );
};

export default NotificationMockupPage;
