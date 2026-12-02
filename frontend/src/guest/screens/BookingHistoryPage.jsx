import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import HistoryHeaderFilter from '../components/HistoryHeaderFilter';
import HistoryStats from '../components/HistoryStats';
import HistoryTable from '../components/HistoryTable';
import { useCurrentUser } from '../utils/authStore';
import { useMyBookings } from '../hooks/useMyBookings';
import { parseBookingCode } from '../utils/bookingFormat';
import { fetchUnreadNotifications } from '../api/notificationApi';
import { markAllNotificationsRead, muteNotifications, NOTIFICATION_EVENT } from '../utils/notificationStore';
import { chatTopics, subscribeTopic } from '../../shared/chatSocket';
import '../styles/BookingHistoryPage.css';

/*
 * LỊCH SỬ ĐẶT PHÒNG (/bookinghistory) - UC19
 * Luồng:
 *   1. Tải mọi đơn của tài khoản từ API (mới nhất trước).
 *   2. Nếu trang trước gửi kèm thông báo (vd "Đã hủy đơn #16") thì hiện một lần rồi xóa khỏi history.
 *   3. Lọc theo mã đơn (ô tìm kiếm) và trạng thái (menu) ngay trên trình duyệt.
 *   4. Bảng đơn: bấm một đơn -> sang trang chi tiết /bookings/:id.
 *   5. Yêu cầu 8: các đơn vừa đổi trạng thái mà khách chưa xem được tô nổi, rồi đánh dấu đã xem
 *      (huy hiệu trên Navbar về 0). Có thông báo mới trong lúc đang mở trang thì tải lại danh sách.
 */
const BookingHistoryPage = () => {
    const user = useCurrentUser();
    // Lịch sử lấy từ database (API #8), gồm cả thông tin hủy đơn
    const { bookings, loading, error, reload } = useMyBookings(user.accountID);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const location = useLocation();
    const navigate = useNavigate();
    const [notice] = useState(location.state?.notice ?? '');
    const [updatedIds, setUpdatedIds] = useState([]);

    // (5) Đơn vừa đổi trạng thái: lấy danh sách để tô nổi trước, sau đó mới đánh dấu đã xem
    useEffect(() => {
        const accountId = user.accountID;
        let ignore = false;
        muteNotifications(true);
        fetchUnreadNotifications(accountId)
            .then((data) => {
                if (!ignore) setUpdatedIds(data.bookingIds);
            })
            .catch(() => {})
            .finally(() => markAllNotificationsRead(accountId));

        const unsubscribe = subscribeTopic(chatTopics.customer(accountId), (event) => {
            if (event?.type !== NOTIFICATION_EVENT) return;
            setUpdatedIds((prev) => (prev.includes(event.bookingId) ? prev : [event.bookingId, ...prev]));
            reload();
            markAllNotificationsRead(accountId);
        });
        return () => {
            ignore = true;
            unsubscribe();
            muteNotifications(false);
        };
    }, [user.accountID, reload]);

    // Xóa thông báo khỏi lịch sử trình duyệt để tải lại trang không hiện lại
    useEffect(() => {
        if (location.state?.notice) {
            navigate(location.pathname, { replace: true, state: null });
        }
    }, [location.pathname, location.state, navigate]);

    // Lọc đơn hàng theo mã đơn và trạng thái
    const filteredBookings = bookings.filter((order) => {
        // Mã đơn là bookingID: gõ "16" hoặc "#16" đều tìm được
        const matchesSearch = String(order.id).includes(parseBookingCode(searchTerm));
        const matchesStatus = statusFilter === 'ALL' || order.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    return (
        <div className="booking-history-page">
            <Navbar />

            <main className="booking-history-container">
                {notice && <p className="booking-history-notice" role="status">{notice}</p>}
                <HistoryHeaderFilter
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                    statusFilter={statusFilter}
                    setStatusFilter={setStatusFilter}
                />
                <HistoryStats bookings={bookings} />
                {loading && <p className="booking-history-state">Đang tải lịch sử đặt phòng...</p>}
                {error && (
                    <p className="booking-history-state error">
                        {error}{' '}
                        <button type="button" className="btn-history-retry" onClick={reload}>Thử lại</button>
                    </p>
                )}
                {!loading && !error && <HistoryTable bookings={filteredBookings} updatedIds={updatedIds} />}
            </main>
        </div>
    );
};

export default BookingHistoryPage;
