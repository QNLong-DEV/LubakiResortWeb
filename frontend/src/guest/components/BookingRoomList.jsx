import React, { useCallback, useState } from 'react';
import RoomPickerModal from './RoomPickerModal';
import StayPriceBreakdown from './StayPriceBreakdown';
import { toBookingRoom } from '../utils/bookingPayment';
import { addDays, countNights, getStayStatus, getToday } from '../utils/roomAvailability';
import { formatPrice } from '../utils/format';
import '../styles/BookingRoomList.css';

const today = getToday();

// Input type="date" dùng lại chung cho hai ô check-in và check-out
const StayDateField = ({ label, value, min, onChange }) => (
    <label className="room-detail-cell">
        <span className="cell-label">{label}</span>
        <span className="cell-value stay-date-field">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2" aria-hidden="true">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <input
                type="date"
                className="stay-date-input"
                value={value}
                min={min}
                max="9999-12-31"
                onChange={(e) => onChange(e.target.value)}
            />
        </span>
    </label>
);

const BookingRoomList = ({ rooms, setRooms }) => {
    const [isPickerOpen, setIsPickerOpen] = useState(false);

    const handleClosePicker = useCallback(() => setIsPickerOpen(false), []);

    const handleAddRooms = (selectedRooms) => {
        setRooms((prev) => [...prev, ...selectedRooms.map((room) => toBookingRoom(room))]);
        setIsPickerOpen(false);
    };

    const handleStayChange = (id, field, value) => {
        setRooms((prev) =>
            prev.map((room) => (room.id === id ? { ...room, [field]: value } : room))
        );
    };

    const handleRemoveRoom = (id) => {
        setRooms((prev) => prev.filter((room) => room.id !== id));
    };

    const sectionHeader = (
        <div className="booking-card-header">
            <div>
                <h2 className="booking-card-title">Thông tin phòng</h2>
                <p className="booking-card-sub">
                    Kiểm tra ngày lưu trú và số lượng phòng
                </p>
            </div>
            <button
                type="button"
                className="btn-outline-add"
                onClick={() => setIsPickerOpen(true)}
            >
                <span>+</span> Thêm phòng
            </button>
        </div>
    );

    return (
        <div className="booking-rooms-wrapper">
            {/* Giữ tiêu đề và nút thêm phòng khi khách đã hủy hết phòng */}
            {rooms.length === 0 && (
                <section className="booking-card room-section-card">
                    {sectionHeader}
                    <p className="booking-rooms-empty">Chưa có phòng nào trong đơn.</p>
                </section>
            )}

            {rooms.map((room, index) => {
                const nights = countNights(room.checkIn, room.checkOut);
                const stayStatus = getStayStatus(room.id, room.checkIn, room.checkOut);

                return (
                    <section className="booking-card room-section-card" key={room.id}>
                        {/* Chỉ hiển thị tiêu đề "Thông tin phòng" ở thẻ đầu tiên giống ảnh thiết kế */}
                        {index === 0 && sectionHeader}

                        <div className="room-cancel-row">
                            <button
                                type="button"
                                className="btn-cancel-orange"
                                onClick={() => handleRemoveRoom(room.id)}
                            >
                                Hủy
                            </button>
                        </div>

                        <div className="room-inner-box">
                            <h3 className="room-inner-name">{room.name}</h3>

                            <div className="room-details-grid">
                                <StayDateField
                                    label="Check-in (từ 14:00)"
                                    value={room.checkIn}
                                    min={today}
                                    onChange={(value) => handleStayChange(room.id, 'checkIn', value)}
                                />

                                <StayDateField
                                    label="Check-out (trước 12:00)"
                                    value={room.checkOut}
                                    min={room.checkIn ? addDays(room.checkIn, 1) : today}
                                    onChange={(value) => handleStayChange(room.id, 'checkOut', value)}
                                />

                                <p className={`stay-status ${stayStatus.type}`} role="status">
                                    {stayStatus.message}
                                </p>

                                <label className="room-detail-cell">
                                    <span className="cell-label">Số đêm</span>
                                    <span className="cell-value">
                                        <input
                                            type="text"
                                            className="stay-nights-input"
                                            value={nights > 0 ? `${nights} đêm` : '—'}
                                            readOnly
                                        />
                                    </span>
                                </label>

                                <div className="room-detail-cell">
                                    <span className="cell-label">Giá cơ bản</span>
                                    <div className="cell-value">
                                        <strong className="gold-text">{formatPrice(room.pricePerNight)} / đêm</strong>
                                    </div>
                                </div>
                            </div>

                            {stayStatus.type !== 'error' && (
                                <StayPriceBreakdown
                                    basePrice={room.pricePerNight}
                                    checkIn={room.checkIn}
                                    checkOut={room.checkOut}
                                />
                            )}
                        </div>
                    </section>
                );
            })}

            {isPickerOpen && (
                <RoomPickerModal
                    addedRoomCodes={rooms.map((room) => room.id)}
                    onConfirm={handleAddRooms}
                    onClose={handleClosePicker}
                />
            )}
        </div>
    );
};

export default BookingRoomList;