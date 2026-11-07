import React, { useState } from 'react';
import '../styles/RoomFilter.css';

const roomTypes = ['Tất cả', 'Standard', 'Superior', 'Deluxe'];

const calendarIcon = (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2" aria-hidden="true">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
);

const chevronIcon = (
    <svg className="filter-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m6 9 6 6 6-6" />
    </svg>
);

const RoomFilter = () => {
    const [selectedType, setSelectedType] = useState('Tất cả');

    return (
        <section className="room-filter-card">
            <h2 className="filter-title serif-font">Tìm Kiếm & Lọc Phòng</h2>

            {/* Ô tìm kiếm */}
            <div className="search-box">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#cfcfcf" strokeWidth="2" aria-hidden="true">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                    type="text"
                    placeholder="Tìm kiếm tên phòng"
                    aria-label="Tìm kiếm tên phòng"
                />
            </div>

            {/* Hàng ngày nhận - ngày trả - số đêm */}
            <div className="filter-row-dates">
                <div className="filter-group">
                    <label htmlFor="filter-check-in">Ngày nhận</label>
                    <div className="input-with-icon">
                        {calendarIcon}
                        <input id="filter-check-in" type="text" defaultValue="12/10/2026" />
                        {chevronIcon}
                    </div>
                </div>

                <div className="filter-group">
                    <label htmlFor="filter-check-out">Ngày trả</label>
                    <div className="input-with-icon">
                        {calendarIcon}
                        <input id="filter-check-out" type="text" defaultValue="15/10/2026" />
                        {chevronIcon}
                    </div>
                </div>

                <div className="filter-group">
                    <label htmlFor="filter-nights">Số đêm</label>
                    <input id="filter-nights" type="text" className="nights-input" defaultValue="3 đêm" readOnly />
                </div>
            </div>

            {/* Hàng loại phòng & số lượng người */}
            <div className="filter-row-options">
                <div className="filter-group">
                    <span className="filter-label">Loại phòng</span>
                    <div className="type-pills">
                        {roomTypes.map((type) => (
                            <button
                                key={type}
                                type="button"
                                className={`type-pill ${selectedType === type ? 'active' : ''}`}
                                aria-pressed={selectedType === type}
                                onClick={() => setSelectedType(type)}
                            >
                                {type}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="filter-group guests-group">
                    <label htmlFor="filter-guests">Số lượng người</label>
                    <input id="filter-guests" type="number" defaultValue={4} min={1} />
                </div>
            </div>

            {/* Khoảng giá */}
            <div className="filter-group">
                <span className="filter-label">Khoảng giá</span>
                <div className="price-range-row">
                    <div className="price-box">
                        <span>Giá từ</span>
                        <input type="text" defaultValue="1.000.000 VNĐ" aria-label="Giá từ" />
                    </div>
                    <div className="price-box">
                        <span>Giá đến</span>
                        <input type="text" defaultValue="5.000.000 VNĐ" aria-label="Giá đến" />
                    </div>
                </div>
            </div>

            <button type="button" className="apply-filter-btn">
                Áp dụng bộ lọc
            </button>
        </section>
    );
};

export default RoomFilter;
