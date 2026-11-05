import React, { useState } from 'react';
import { roomsList } from '../data/rooms';
import '../styles/RoomGrid.css';

const RoomGrid = ({ selectedFloor }) => {
    const [currentPage, setCurrentPage] = useState(1);

    return (
        <section className="room-grid-section">
            <h2 className="room-grid-heading serif-font">
                Danh Sách Phòng Thuộc {selectedFloor}
            </h2>

            <div className="room-cards-grid">
                {roomsList.map((room, index) => (
                    <div className="room-item-card" key={index}>
                        <div className="room-card-img-wrap">
                            <img src={room.image} alt={room.name} />
                            <span className="badge-room-code">{room.code}</span>
                            <span
                                className={`badge-room-status ${
                                    room.isAvailable ? 'available' : 'unavailable'
                                }`}
                            >
                                {room.status}
                            </span>
                        </div>

                        <div className="room-card-body">
                            <span className="price-label">Giá mỗi đêm</span>
                            <div className="price-value">{room.price}</div>

                            <div className="room-meta">{room.category}</div>
                            <h3 className="room-card-title serif-font">{room.name}</h3>
                            <p className="room-card-desc">{room.desc}</p>

                            <div className="room-bed-info">
                                <span>🛏️</span> {room.bed}
                            </div>

                            <div className="room-card-actions">
                                <button className="btn-room-detail">Chi tiết &rsaquo;</button>
                                {room.isAvailable ? (
                                    <button className="btn-room-book">Đặt ngay</button>
                                ) : (
                                    <button className="btn-room-disabled" disabled>
                                        Hết phòng
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Phân trang */}
            <div className="room-pagination">
                <button className="page-btn">&larr;</button>
                {[1, 2, 3].map((page) => (
                    <button
                        key={page}
                        className={`page-btn ${currentPage === page ? 'active' : ''}`}
                        onClick={() => setCurrentPage(page)}
                    >
                        {page}
                    </button>
                ))}
                <button className="page-btn">&rarr;</button>
            </div>
        </section>
    );
};

export default RoomGrid;