import React from 'react';
import '../styles/CartStats.css';

const calendarIcon = (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#8a7230" strokeWidth="2">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
);

const clockIcon = (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#8a7230" strokeWidth="2">
        <circle cx="12" cy="13" r="8" />
        <path d="M12 9v4l2 2" />
        <path d="M5 3 2 6" />
        <path d="m22 6-3-3" />
    </svg>
);

const refreshIcon = (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#8a7230" strokeWidth="2">
        <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
        <path d="M21 3v5h-5" />
    </svg>
);

const CartStats = ({ totalRooms, pendingCount, timeRemaining, totalAmount }) => {
    const statsData = [
        {
            label: 'Tổng số phòng',
            value: totalRooms,
            icon: calendarIcon,
            isGold: false,
        },
        {
            label: 'Chờ thanh toán',
            value: pendingCount,
            icon: calendarIcon,
            isGold: false,
        },
        {
            label: 'Thời hạn giữ phòng',
            value: timeRemaining,
            icon: clockIcon,
            isGold: true,
        },
        {
            label: 'Tổng chi phí',
            value: totalAmount,
            icon: refreshIcon,
            isGold: true,
        },
    ];

    return (
        <section className="cart-stats-grid">
            {statsData.map((stat, idx) => (
                <div className="cart-stat-card" key={idx}>
                    <div className="cart-stat-top">
                        <span className="cart-stat-icon">{stat.icon}</span>
                        <span className="cart-stat-label">{stat.label}</span>
                    </div>
                    <div
                        className={`cart-stat-value ${stat.isGold ? 'gold-stat-text' : ''
                            }`}
                    >
                        {stat.value}
                    </div>
                </div>
            ))}
        </section>
    );
};

export default CartStats;