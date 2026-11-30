import React, { useState } from 'react';
import { bookingStatusLabels } from '../utils/bookingFormat';
import '../styles/HistoryHeaderFilter.css';

const statusOptions = [
    { value: 'ALL', label: 'Tất cả' },
    ...Object.entries(bookingStatusLabels).map(([value, label]) => ({ value, label })),
];

const HistoryHeaderFilter = ({
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
}) => {
    const [showDropdown, setShowDropdown] = useState(false);

    return (
        <section className="history-header-bar">
            <div className="history-title-group">
                <h1 className="history-main-title">Lịch sử đặt phòng</h1>
                <p className="history-subtitle">
                    Quản lý và theo dõi các đơn đặt phòng của bạn tại Lubaki Resort.
                </p>
            </div>

            <div className="history-actions-group">
                {/* Ô tìm kiếm theo mã đơn */}
                <div className="history-search-box">
                    <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#d4af37"
                        strokeWidth="2"
                    >
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                    <input
                        type="text"
                        placeholder="Tìm kiếm theo mã đơn..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                {/* Nút lọc theo trạng thái */}
                <div className="history-filter-wrapper">
                    <button
                        type="button"
                        className="history-filter-btn"
                        onClick={() => setShowDropdown(!showDropdown)}
                    >
                        <svg
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#d4af37"
                            strokeWidth="2"
                        >
                            <line x1="4" y1="8" x2="20" y2="8" />
                            <line x1="4" y1="16" x2="20" y2="16" />
                            <circle cx="9" cy="8" r="2" fill="#161616" />
                            <circle cx="15" cy="16" r="2" fill="#161616" />
                        </svg>
                        <span>
                            {statusFilter === 'ALL'
                                ? 'Lọc theo trạng thái'
                                : bookingStatusLabels[statusFilter]}
                        </span>
                    </button>

                    {showDropdown && (
                        <ul className="filter-dropdown-menu">
                            {statusOptions.map((option) => (
                                <li
                                    key={option.value}
                                    className={statusFilter === option.value ? 'active' : ''}
                                    onClick={() => {
                                        setStatusFilter(option.value);
                                        setShowDropdown(false);
                                    }}
                                >
                                    {option.label}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </section>
    );
};

export default HistoryHeaderFilter;