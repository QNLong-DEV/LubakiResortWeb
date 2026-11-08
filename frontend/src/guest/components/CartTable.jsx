import React from 'react';
import { formatPrice } from '../data/services';
import { getRoomCost, getRoomProblem } from '../utils/bookingPayment';
import { countNights, formatDate } from '../utils/roomAvailability';
import '../styles/CartTable.css';

const CartTable = ({ rooms, onRemoveRoom }) => {
    return (
        <section className="cart-table-card">
            <div className="cart-table-responsive">
                <table className="cart-table">
                    <thead>
                        <tr>
                            <th>Phòng</th>
                            {/* <th>Thời gian lưu trú</th>
                            <th>Số đêm</th> */}
                            {/* <th>Tạm tính</th> */}
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {rooms.length > 0 ? (
                            rooms.map((room) => {
                                const problem = getRoomProblem(room);
                                return (
                                    <tr key={room.id}>
                                        <td>
                                            <div className="cart-room-name">{room.name}</div>
                                            <div className="cart-order-code">
                                                {room.id} · {formatPrice(room.pricePerNight)} / đêm
                                            </div>
                                            {problem && <div className="cart-room-problem">{problem}</div>}
                                        </td>
                                        {/* <td>
                                            <div className="cart-stay-period">
                                                <svg
                                                    width="14"
                                                    height="14"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="#d4af37"
                                                    strokeWidth="2"
                                                >
                                                    <rect x="3" y="4" width="18" height="18" rx="2" />
                                                    <line x1="16" y1="2" x2="16" y2="6" />
                                                    <line x1="8" y1="2" x2="8" y2="6" />
                                                    <line x1="3" y1="10" x2="21" y2="10" />
                                                </svg>
                                                <span>{formatDate(room.checkIn)} - {formatDate(room.checkOut)}</span>
                                            </div>
                                        </td> */}
                                        {/* <td className="cart-guests-cell">{countNights(room.checkIn, room.checkOut)} đêm</td>
                                        <td className="cart-cost-cell">{formatPrice(getRoomCost(room))}</td> */}
                                        <td>
                                            <button
                                                type="button"
                                                className="cart-remove-btn"
                                                aria-label={`Xóa ${room.id} khỏi giỏ hàng`}
                                                onClick={() => onRemoveRoom(room.id)}
                                            >
                                                Xóa
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td colSpan="5" className="cart-empty-msg">
                                    Giỏ hàng của bạn hiện đang trống.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
};

export default CartTable;
