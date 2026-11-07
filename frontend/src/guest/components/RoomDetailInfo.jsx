import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toBookingRoom } from '../utils/bookingPayment';
import { addToCart, useCart } from '../utils/cartStore';
import '../styles/RoomDetailInfo.css';

const RoomDetailInfo = ({ room }) => {
    const navigate = useNavigate();
    const isInCart = useCart().some((item) => item.id === room.code);

    const amenities = [
        { icon: '📐', label: `Diện tích ${room.areaM2}m²` },
        { icon: '👥', label: `Tối đa ${room.maxCapacity} khách` },
        { icon: '🛌', label: room.bed },
    ];

    return (
        <section className="room-detail-info">
            {/* Tiêu đề & vị trí */}
            <div className="room-header-center">
                <h1 className="room-main-title serif-heading">{room.name}</h1>
                <p className="room-main-subtitle">{room.desc}</p>
                <div className="room-location-pill">
                    <span className="location-dot">🏢</span>
                    <span>Phòng thuộc {room.zoneName} • {room.floorLabel}</span>
                </div>
            </div>

            {/* Hình ảnh chính */}
            <div className="room-hero-banner">
                <img src={room.image} alt={room.name} className="room-hero-img" />
                <span className="room-code-badge">{room.code}</span>
                <div className="room-price-badge">
                    <span className="price-caption">Giá mỗi đêm</span>
                    <div className="price-amount">
                        <strong>{room.price}</strong> <span>/ đêm</span>
                    </div>
                </div>
            </div>

            {/* Thông tin lấy từ RoomTypes: areaM2, maxCapacity, bedInfo */}
            <div className="room-amenities-block">
                <h3 className="block-label">Thông tin phòng</h3>
                <div className="amenities-pills">
                    {amenities.map((item) => (
                        <div className="amenity-pill" key={item.label}>
                            <span>{item.icon}</span>
                            <span>{item.label}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Nút thao tác */}
            {room.isAvailable ? (
                <div className="room-cta-group">
                    <button
                        type="button"
                        className="btn-gold-action"
                        disabled={isInCart}
                        onClick={() => addToCart(toBookingRoom(room))}
                    >
                        {isInCart ? 'Đã Có Trong Giỏ Hàng' : 'Thêm Vào Giỏ Hàng'}
                    </button>
                    <button
                        type="button"
                        className="btn-gold-action"
                        onClick={() => navigate('/bookingform', { state: { rooms: [toBookingRoom(room)] } })}
                    >
                        Đặt Phòng Ngay
                    </button>
                </div>
            ) : (
                <p className="room-action-note">Phòng hiện không nhận đặt: {room.statusLabel}.</p>
            )}
            {isInCart && (
                <p className="room-action-note">
                    <Link to="/bookingcart">Xem giỏ hàng</Link>
                </p>
            )}
        </section>
    );
};

export default RoomDetailInfo;
