import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import HistoryHeaderFilter from '../components/HistoryHeaderFilter';
import HistoryStats from '../components/HistoryStats';
import HistoryTable from '../components/HistoryTable';
import { useCurrentUser } from '../utils/authStore';
import { parseBookingCode } from '../utils/orderStore';
import { useMyBookings } from '../hooks/useMyBookings';
import '../styles/BookingHistoryPage.css';

const BookingHistoryPage = () => {
    const user = useCurrentUser();
    // Lịch sử lấy từ database (API #8), gồm cả thông tin hủy đơn
    const { bookings, loading, error, reload } = useMyBookings(user.accountID);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const location = useLocation();
    const navigate = useNavigate();
    const [notice] = useState(location.state?.notice ?? '');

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
                {!loading && !error && <HistoryTable bookings={filteredBookings} />}
            </main>
        </div>
    );
};

export default BookingHistoryPage;
