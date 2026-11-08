import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useRooms } from '../hooks/useRooms';
import '../styles/LandingRooms.css';

// Số loại phòng hiển thị mỗi lần trên carousel
const PAGE_SIZE = 3;

// Mỗi loại phòng một thẻ: ảnh và đường dẫn lấy từ phòng đầu tiên của loại đó, giá thấp nhất, sức chứa, số phòng
const groupByRoomType = (rooms) => {
    const groups = new Map();
    rooms.forEach((room) => {
        const group = groups.get(room.roomTypeId);
        if (!group) {
            groups.set(room.roomTypeId, {
                roomTypeId: room.roomTypeId,
                name: room.typeName,
                minPrice: Number(room.basePrice),
                maxCapacity: room.maxCapacity,
                areaM2: room.areaM2,
                image: room.image,
                sampleRoomId: room.id,
                count: 1,
            });
            return;
        }
        group.count += 1;
        group.minPrice = Math.min(group.minPrice, Number(room.basePrice));
    });
    return [...groups.values()].sort((a, b) => a.minPrice - b.minPrice);
};

const LandingRooms = () => {
    const { rooms, loading, error, reload } = useRooms();
    const [page, setPage] = useState(0);

    const roomTypes = groupByRoomType(rooms);
    const totalPages = Math.max(Math.ceil(roomTypes.length / PAGE_SIZE), 1);
    const currentPage = Math.min(page, totalPages - 1);
    const visible = roomTypes.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);

    // Hết trang thì quay vòng về đầu/cuối
    const goTo = (step) => setPage((currentPage + step + totalPages) % totalPages);

    return (
        <section className="landing-rooms" id="rooms">
            <div className="rooms-container">
                <div className="rooms-header">
                    <h2 className="rooms-title serif-title">Khám Phá Thế Giới Nhỏ Của Chúng Tôi</h2>
                    <Link to="/rooms" className="rooms-view-all">Khám Phá</Link>
                </div>

                {loading && <p className="rooms-message">Đang tải danh sách phòng...</p>}
                {error && (
                    <p className="rooms-message">
                        {error}{' '}
                        <button type="button" className="rooms-retry" onClick={reload}>Thử lại</button>
                    </p>
                )}

                {!loading && !error && (
                    <>
                        <div className="rooms-carousel-wrapper">
                            {totalPages > 1 && (
                                <button
                                    type="button"
                                    className="carousel-arrow left"
                                    onClick={() => goTo(-1)}
                                    aria-label="Xem các loại phòng trước"
                                >
                                    &lsaquo;
                                </button>
                            )}

                            <div className="rooms-grid">
                                {visible.map((type) => (
                                    <Link to={`/rooms/${type.sampleRoomId}`} className="room-card" key={type.roomTypeId}>
                                        <img src={type.image} alt={type.name} className="room-img" />
                                        <h3 className="room-name">{type.name}</h3>
                                        <p className="room-price">
                                            Từ {type.minPrice.toLocaleString('vi-VN')} VNĐ/Đêm
                                        </p>
                                        <p className="room-meta">
                                            {type.areaM2} m² · Tối đa {type.maxCapacity} khách · {type.count} phòng
                                        </p>
                                    </Link>
                                ))}
                            </div>

                            {totalPages > 1 && (
                                <button
                                    type="button"
                                    className="carousel-arrow right"
                                    onClick={() => goTo(1)}
                                    aria-label="Xem các loại phòng tiếp theo"
                                >
                                    &rsaquo;
                                </button>
                            )}
                        </div>

                        {totalPages > 1 && (
                            <p className="rooms-page-indicator">
                                {currentPage + 1} / {totalPages}
                            </p>
                        )}
                    </>
                )}
            </div>
        </section>
    );
};

export default LandingRooms;
