import React from 'react';
import '../styles/HistoryStats.css';

const calendarIcon = (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
);

const statusCircleIcon = (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2">
        <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
        <path d="M21 3v5h-5" />
    </svg>
);

const HistoryStats = ({ bookings }) => {
    const countByStatus = (status) => bookings.filter((order) => order.status === status).length;

    const statsItems = [
        { label: 'Tổng số đơn', value: bookings.length, icon: calendarIcon },
        { label: 'Đang chờ xác nhận', value: countByStatus('PENDING'), icon: calendarIcon },
        { label: 'Đã xác nhận', value: countByStatus('CONFIRMED'), icon: statusCircleIcon },
        { label: 'Đã hoàn tất', value: countByStatus('CHECKED_OUT'), icon: statusCircleIcon },
        { label: 'Đã hủy', value: countByStatus('CANCELLED'), icon: statusCircleIcon },
    ];

    return (
        <section className="history-stats-grid">
            {statsItems.map((stat, index) => (
                <div className="history-stat-card" key={index}>
                    <div className="stat-card-top">
                        <span className="stat-icon-box">{stat.icon}</span>
                        <span className="stat-label">{stat.label}</span>
                    </div>
                    <div className="stat-value">{stat.value}</div>
                </div>
            ))}
        </section>
    );
};

export default HistoryStats;