import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formatPrice } from '../utils/format';
import { getRoomProblem } from '../utils/bookingPayment';
import '../styles/CartTable.css';

// ----- Icon nhỏ cho cột "Thông tin" -----
const Icon = ({ children }) => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        {children}
    </svg>
);
const IconPin = () => <Icon><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></Icon>;
const IconUsers = () => (
    <Icon>
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </Icon>
);
const IconArea = () => <Icon><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M9 21V9" /></Icon>;
const IconBed = () => <Icon><path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9" /></Icon>;

// Map rỗng dùng làm mặc định, tạo một lần để không tạo Map mới mỗi lần render
const NO_DETAILS = new Map();

// Bấm vào link/nút bên trong dòng thì để link/nút tự xử lý, không mở trang chi tiết
const isInteractive = (target) => Boolean(target.closest('a, button'));

/*
 * Một dòng phòng trong giỏ.
 * room:   dữ liệu lưu trong giỏ (id = "Phòng 101", roomId, name, pricePerNight, checkIn, checkOut...)
 * detail: thông tin đầy đủ của phòng từ API (ảnh, loại, tầng, khu...); undefined nếu phòng không còn mở đặt
 */
const CartRow = ({ room, detail, onOpen, onRemove }) => {
    const problem = getRoomProblem(room); // "Trùng lịch..." / "Thiếu ngày..." hoặc '' nếu hợp lệ
    const typeName = room.typeName || detail?.typeName;
    const capacity = detail?.maxCapacity ?? room.maxCapacity;

    return (
        <tr
            className="cart-row-link"
            tabIndex={0}
            title="Xem chi tiết phòng"
            // Bấm vào dòng (trừ nút Xóa, link tên phòng) -> mở trang chi tiết phòng
            onClick={(e) => !isInteractive(e.target) && onOpen()}
            // Bàn phím: Tab tới dòng rồi Enter cũng mở chi tiết
            onKeyDown={(e) => e.key === 'Enter' && e.target === e.currentTarget && onOpen()}
        >
            {/* Cột 1: ảnh + tên (link) + mã + loại phòng + cảnh báo trùng lịch */}
            <td>
                <div className="cart-room-cell">
                    {detail?.image ? (
                        <img className="cart-room-thumb" src={detail.image} alt={room.name} loading="lazy" />
                    ) : (
                        <div className="cart-room-thumb is-empty" aria-hidden="true" />
                    )}
                    <div>
                        <Link to={`/rooms/${room.roomId}`} className="cart-room-name">{room.name}</Link>
                        <div className="cart-order-code">{room.id}</div>
                        {typeName && <span className="cart-room-type">{typeName}</span>}
                        {problem && <div className="cart-room-problem">{problem}</div>}
                    </div>
                </div>
            </td>

            {/* Cột 2: tầng · khu, sức chứa, diện tích, giường (cần dữ liệu từ API) */}
            <td>
                {detail ? (
                    <ul className="cart-room-facts">
                        <li><IconPin />{detail.floorLabel}{detail.zoneName ? ` · ${detail.zoneName}` : ''}</li>
                        {capacity && <li><IconUsers />Tối đa {capacity} khách</li>}
                        {detail.areaM2 && <li><IconArea />{detail.areaM2} m²</li>}
                        {detail.bedInfo && <li><IconBed />{detail.bedInfo}</li>}
                    </ul>
                ) : (
                    <span className="cart-room-muted">
                        {capacity ? `Tối đa ${capacity} khách. ` : ''}Chưa lấy được thông tin chi tiết của phòng.
                    </span>
                )}
            </td>

            {/* Cột 3: giá mới nhất từ API, không có thì dùng giá lúc thêm vào giỏ */}
            <td className="cart-price-cell">{formatPrice(detail?.basePrice ?? room.pricePerNight)}</td>

            {/* Cột 4: xóa phòng khỏi giỏ */}
            <td>
                <button type="button" className="cart-remove-btn" aria-label={`Xóa ${room.id} khỏi giỏ hàng`} onClick={onRemove}>
                    Xóa
                </button>
            </td>
        </tr>
    );
};

/*
 * BẢNG PHÒNG TRONG GIỎ HÀNG
 * rooms:        các phòng cần hiện (đã lọc ở BookingCartPage)
 * roomsById:    Map roomId -> thông tin đầy đủ từ API, để hiện ảnh, loại, tầng, sức chứa...
 * emptyMessage: câu hiện khi bảng trống ("giỏ trống" hoặc "không khớp bộ lọc")
 */
const CartTable = ({ rooms, roomsById = NO_DETAILS, onRemoveRoom, emptyMessage = 'Giỏ hàng của bạn hiện đang trống.' }) => {
    const navigate = useNavigate();

    return (
        <section className="cart-table-card">
            <div className="cart-table-responsive">
                <table className="cart-table">
                    <thead>
                        <tr>
                            <th>Phòng</th>
                            <th>Thông tin</th>
                            <th>Giá / đêm</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {rooms.length > 0 ? (
                            rooms.map((room) => (
                                <CartRow
                                    key={room.id}
                                    room={room}
                                    detail={roomsById.get(room.roomId)}
                                    onOpen={() => navigate(`/rooms/${room.roomId}`)}
                                    onRemove={() => onRemoveRoom(room.id)}
                                />
                            ))
                        ) : (
                            <tr>
                                <td colSpan="4" className="cart-empty-msg">{emptyMessage}</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
};

export default CartTable;
