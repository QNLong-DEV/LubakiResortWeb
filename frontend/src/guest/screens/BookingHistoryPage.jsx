import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import HistoryHeaderFilter from '../components/HistoryHeaderFilter';
import HistoryStats from '../components/HistoryStats';
import HistoryTable from '../components/HistoryTable';
import '../styles/BookingHistoryPage.css';

const initialBookings = [
    {
        id: 'LUB-2023-001',
        roomCount: 1,
        stayPeriod: '12/10/2023 - 15/10/2023',
        totalCost: '12.500.000đ',
        status: 'Đã hoàn tất',
        statusType: 'completed',
    },
    {
        id: 'LUB-2023-089',
        roomCount: 1,
        stayPeriod: '25/11/2023 - 28/11/2023',
        totalCost: '6.800.000đ',
        status: 'Đang chờ xác nhận',
        statusType: 'pending',
    },
    {
        id: 'LUB-2023-102',
        roomCount: 2,
        stayPeriod: '01/01/2024 - 03/01/2024',
        totalCost: '45.000.000đ',
        status: 'Đã hủy',
        statusType: 'cancelled',
    },
];

const BookingHistoryPage = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('Tất cả');

    // Lọc đơn hàng theo mã đơn và trạng thái
    const filteredBookings = initialBookings.filter((item) => {
        const matchesSearch = item.id
            .toLowerCase()
            .includes(searchTerm.toLowerCase());
        const matchesStatus =
            statusFilter === 'Tất cả' || item.status === statusFilter;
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
                <HistoryStats />
                <HistoryTable bookings={filteredBookings} />
            </main>
        </div>
    );
};

export default BookingHistoryPage;