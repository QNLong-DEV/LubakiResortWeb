import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import HistoryHeaderFilter from '../components/HistoryHeaderFilter';
import HistoryStats from '../components/HistoryStats';
import HistoryTable from '../components/HistoryTable';
import { useCurrentUser } from '../utils/authStore';
import { formatBookingCode, getOrdersOfAccount } from '../utils/orderStore';
import { useAccountCancellations } from '../utils/useAccountCancellations';
import '../styles/BookingHistoryPage.css';

const BookingHistoryPage = () => {
    const user = useCurrentUser();
    useAccountCancellations(user.accountID);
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

    const bookings = getOrdersOfAccount(user.accountID);

    // Lọc đơn hàng theo mã đơn và trạng thái
    const filteredBookings = bookings.filter((order) => {
        const matchesSearch = formatBookingCode(order)
            .toLowerCase()
            .includes(searchTerm.toLowerCase());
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
                <HistoryTable bookings={filteredBookings} />
            </main>
        </div>
    );
};

export default BookingHistoryPage;
