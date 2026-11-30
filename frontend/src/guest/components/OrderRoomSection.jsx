import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDate, formatPrice } from '../utils/format';
import '../styles/OrderRoomSection.css';

const OrderRoomSection = ({ rooms, canReview, onOpenReview }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();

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
                </div>
            </div>

            <div className="order-table-card">
                <div className="order-table-scroll">
                    <table className="order-room-table">
                        <thead>
                            <tr>
                                <th>Phòng</th>
                                <th>Thời gian lưu trú</th>
                                <th>Số đêm</th>
                                <th>Đơn giá</th>
                                <th>Thành tiền</th>
                                <th className="action-col"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredRooms.map((room) => (
                                <tr key={room.id}>
                                    <td className="room-title-cell">{room.name}</td>
                                    <td>
                                        <div className="stay-date-wrap">
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2">
                                                <rect x="3" y="4" width="18" height="18" rx="2" />
                                                <line x1="16" y1="2" x2="16" y2="6" />
                                                <line x1="8" y1="2" x2="8" y2="6" />
                                                <line x1="3" y1="10" x2="21" y2="10" />
                                            </svg>
                                            <span>{formatDate(room.checkIn)} - {formatDate(room.checkOut)}</span>
                                        </div>
                                    </td>
                                    <td className="room-guests-cell">{room.numberOfNight} đêm</td>
                                    <td className="room-guests-cell">{formatPrice(room.pricePerNight)}</td>
                                    <td className="room-cost-cell">{formatPrice(room.cost)}</td>
                                    <td className="room-actions-cell">
                                        <div className="room-btn-group">
                                            <button
                                                type="button"
                                                className="btn-gold-sm"
                                                onClick={() => navigate(`/rooms/${room.roomId}`)}
                                            >
                                                Chi tiết
                                            </button>
                                            {canReview && (
                                                <button
                                                    type="button"
                                                    className="btn-gold-sm"
                                                    onClick={() => onOpenReview(room)}
                                                >
                                                    {room.reviewId ? `Sửa đánh giá ★${room.rating}` : 'Đánh giá'}
                                                </button>
                                            )}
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