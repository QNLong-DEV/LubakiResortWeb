import React from 'react';
import '../styles/CartTable.css';

const CartTable = ({ rooms }) => {
    return (
        <section className="cart-table-card">
            <div className="cart-table-responsive">
                <table className="cart-table">
                    <thead>
                        <tr>
                            <th>Loại phòng</th>
                            <th>Thời gian lưu trú</th>
                            <th>Số khách</th>
                            <th>Tổng chi phí</th>
                            <th>Trạng thái</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rooms.length > 0 ? (
                            rooms.map((room) => (
                                <tr key={room.id}>
                                    <td>
                                        <div className="cart-room-name">{room.roomName}</div>
                                        <div className="cart-order-code">
                                            Mã đơn: {room.id}
                                        </div>
                                    </td>
                                    <td>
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
                                            <span>{room.stayPeriod}</span>
                                        </div>
                                    </td>
                                    <td className="cart-guests-cell">{room.guests}</td>
                                    <td className="cart-cost-cell">{room.priceFormatted}</td>
                                    <td>
                                        <span className="cart-holding-badge">
                                            {room.status}
                                        </span>
                                    </td>
                                </tr>
                            ))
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