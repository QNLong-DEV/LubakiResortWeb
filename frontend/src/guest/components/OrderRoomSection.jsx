import React, { useState } from 'react';
import '../styles/OrderRoomSection.css';

const OrderRoomSection = ({ rooms, onOpenReview }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredRooms = rooms.filter((room) =>
        room.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <section className="order-section-block">
            <div className="order-section-top">
                <h2 className="order-section-heading">Các loại phòng</h2>

                <div className="order-section-tools">
                    <div className="order-search-input">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2">
                            <circle cx="11" cy="11" r="8" />
                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                        </svg>
                        <input
                            type="text"
                            placeholder="Tìm kiếm phòng..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <button type="button" className="order-icon-filter-btn" aria-label="Lọc phòng">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2">
                            <line x1="4" y1="8" x2="20" y2="8" />
                            <line x1="4" y1="16" x2="20" y2="16" />
                            <circle cx="9" cy="8" r="2" fill="#161616" />
                            <circle cx="15" cy="16" r="2" fill="#161616" />
                        </svg>
                    </button>
                </div>
            </div>

            <div className="order-table-card">
                <div className="order-table-scroll">
                    <table className="order-room-table">
                        <thead>
                            <tr>
                                <th>Loại phòng</th>
                                <th>Thời gian lưu trú</th>
                                <th>Số khách</th>
                                <th>Tổng chi phí</th>
                                <th className="action-col"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredRooms.map((room, index) => (
                                <tr key={index}>
                                    <td className="room-title-cell">{room.name}</td>
                                    <td>
                                        <div className="stay-date-wrap">
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2">
                                                <rect x="3" y="4" width="18" height="18" rx="2" />
                                                <line x1="16" y1="2" x2="16" y2="6" />
                                                <line x1="8" y1="2" x2="8" y2="6" />
                                                <line x1="3" y1="10" x2="21" y2="10" />
                                            </svg>
                                            <span>{room.stayPeriod}</span>
                                        </div>
                                    </td>
                                    <td className="room-guests-cell">{room.guests}</td>
                                    <td className="room-cost-cell">{room.totalCost}</td>
                                    <td className="room-actions-cell">
                                        <div className="room-btn-group">
                                            <button type="button" className="btn-gold-sm">
                                                Chi tiết
                                            </button>
                                            <button
                                                type="button"
                                                className="btn-gold-sm"
                                                onClick={() => onOpenReview(room)}
                                            >
                                                Đánh giá
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    );
};

export default OrderRoomSection;