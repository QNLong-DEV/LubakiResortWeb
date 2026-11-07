import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import HistoryHeaderFilter from '../components/HistoryHeaderFilter';
import HistoryStats from '../components/HistoryStats';
import HistoryTable from '../components/HistoryTable';
import { useCurrentUser } from '../utils/authStore';
import { formatBookingCode, getOrdersOfAccount } from '../utils/orderStore';
import '../styles/BookingHistoryPage.css';

const BookingHistoryPage = () => {
    const user = useCurrentUser();
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');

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
