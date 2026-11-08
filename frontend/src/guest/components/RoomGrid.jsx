import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { floorsData } from './RoomBanner';
import { useRooms } from '../hooks/useRooms';
import { toBookingRoom } from '../utils/bookingPayment';
import '../styles/RoomGrid.css';

const PAGE_SIZE = 6;

const RoomGrid = ({ selectedFloor }) => {
    const [currentPage, setCurrentPage] = useState(1);
    const navigate = useNavigate();
    const { rooms: allRooms, loading, error, reload } = useRooms();

    const { floorId } = floorsData.find((floor) => floor.id === selectedFloor);
    const rooms = allRooms.filter((room) => room.floorId === floorId);
    const totalPages = Math.max(Math.ceil(rooms.length / PAGE_SIZE), 1);
    const pageRooms = rooms.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    // Đổi tầng thì quay về trang đầu
    useEffect(() => {
        setCurrentPage(1);
    }, [selectedFloor]);

    const renderMessage = () => {
        if (loading) return <p className="room-grid-empty">Đang tải danh sách phòng...</p>;
        if (error) {
            return (
                <p className="room-grid-empty">
                    {error}{' '}
                    <button type="button" className="page-btn" onClick={reload}>
                        Thử lại
                    </button>
                </p>
            );
        }
        if (rooms.length === 0) {
            return <p className="room-grid-empty">{selectedFloor} là không gian chung, không có phòng nghỉ.</p>;
        }
        return null;
    };

    return (
        <section className="room-grid-section">
            <h2 className="room-grid-heading serif-font">
                Danh Sách Phòng Thuộc {selectedFloor}
            </h2>

            <div className="room-cards-grid">
                {renderMessage()}

                {!loading && !error && pageRooms.map((room) => (
                    <div className="room-item-card" key={room.id}>
                        <div className="room-card-img-wrap">
                            <img src={room.image} alt={room.name} />
                            <span className="badge-room-code">{room.code}</span>
                            <span
                                className={`badge-room-status ${
                                    room.isAvailable ? 'available' : 'unavailable'
                                }`}
                            >
                                {room.statusLabel}
                            </span>
                        </div>

                        <div className="room-card-body">
                            <span className="price-label">Giá mỗi đêm</span>
                            <div className="price-value">{room.price}</div>

                            <div className="room-meta">{room.category}</div>
                            <h3 className="room-card-title serif-font">{room.name}</h3>
                            <p className="room-card-desc">{room.desc}</p>

                            <div className="room-bed-info">
                                <span>🛏️</span> {room.bed} · Tối đa {room.maxCapacity} khách
                            </div>

                            <div className="room-card-actions">
                                <button className="btn-room-detail" onClick={() => navigate(`/rooms/${room.id}`)}>
                                    Chi tiết &rsaquo;
                                </button>
                                {room.isAvailable ? (
                                    <button
                                        className="btn-room-book"
                                        onClick={() => navigate('/bookingform', { state: { rooms: [toBookingRoom(room)] } })}
                                    >
                                        Đặt ngay
                                    </button>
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

            {/* Phân trang: chỉ hiện khi tầng có nhiều hơn một trang */}
            {!loading && !error && totalPages > 1 && (
                <div className="room-pagination">
                    <button
                        className="page-btn"
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage((page) => page - 1)}
                        aria-label="Trang trước"
                    >
                        &larr;
                    </button>
                    {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                        <button
                            key={page}
                            className={`page-btn ${currentPage === page ? 'active' : ''}`}
                            onClick={() => setCurrentPage(page)}
                        >
                            {page}
                        </button>
                    ))}
                    <button
                        className="page-btn"
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage((page) => page + 1)}
                        aria-label="Trang sau"
                    >
                        &rarr;
                    </button>
                </div>
            )}
        </section>
    );
};

export default RoomGrid;
