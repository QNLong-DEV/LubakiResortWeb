import React, { useState } from 'react';
import '../styles/RoomFilter.css';

const RoomFilter = () => {
    const [selectedType, setSelectedType] = useState('Tất cả');
    const roomTypes = ['Tất cả', 'Standard', 'Superior', 'Deluxe'];

    return (
        <section className="room-filter-card">
            <h2 className="filter-title serif-font">Tìm Kiếm & Lọc Phòng</h2>

            {/* Ô tìm kiếm */}
            <div className="search-box">
                <span className="search-icon">🔍</span>
                <input
                    type="text"
                    placeholder="Tìm kiếm tên phòng..."
                />
            </div>

            {/* Hàng ngày nhận - ngày trả - số đêm */}
            <div className="filter-row-dates">
                <div className="filter-group">
                    <label>Ngày nhận</label>
                    <div className="input-with-icon">
                        <span>📅</span>
                        <input type="text" defaultValue="12/10/2026" />
                    </div>
                </div>

                <div className="filter-group">
                    <label>Ngày trả</label>
                    <div className="input-with-icon">
                        <span>📅</span>
                        <input type="text" defaultValue="15/10/2026" />
                    </div>
                </div>

                <div className="filter-group">
                    <label>Số đêm</label>
                    <input type="text" className="nights-input" defaultValue="3 đêm" readOnly />
                </div>
            </div>

            {/* Hàng loại phòng & số lượng người */}
            <div className="filter-row-options">
                <div className="filter-group">
                    <label>Loại phòng</label>
                    <div className="type-pills">
                        {roomTypes.map((type) => (
                            <button
                                key={type}
                                type="button"
                                className={`type-pill ${selectedType === type ? 'active' : ''}`}
                                onClick={() => setSelectedType(type)}
                            >
                                {type}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="filter-group guests-group">
                    <label>Số lượng người</label>
                    <input type="number" defaultValue={4} min={1} />
                </div>
            </div>

            {/* Khoảng giá */}
            <div className="filter-group">
                <label>Khoảng giá</label>
                <div className="price-range-row">
                    <div className="price-box">
                        <span>Giá từ:</span>
                        <input type="text" defaultValue="1.000.000 VNĐ" />
                    </div>
                    <div className="price-box">
                        <span>Giá đến:</span>
                        <input type="text" defaultValue="5.000.000 VNĐ" />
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