import React from 'react';
import '../styles/HistoryTable.css';

const HistoryTable = ({ bookings }) => {
    return (
        <section className="history-table-card">
            <div className="history-table-responsive">
                <table className="history-table">
                    <thead>
                        <tr>
                            <th>Mã đơn hàng</th>
                            <th>Số lượng phòng</th>
                            <th>Thời gian lưu trú</th>
                            <th>Tổng chi phí</th>
                            <th>Trạng thái</th>
                            <th className="text-right">Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {bookings.length > 0 ? (
                            bookings.map((order) => (
                                <tr key={order.id}>
                                    <td className="order-id-cell">
                                        {order.id.replace(/-(?=\d+$)/, '-\n')}
                                    </td>
                                    <td className="room-count-cell">{order.roomCount}</td>
                                    <td>
                                        <div className="stay-period-cell">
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
                                            <span>{order.stayPeriod}</span>
                                        </div>
                                    </td>
                                    <td className="total-cost-cell">{order.totalCost}</td>
                                    <td>
                                        <span
                                            className={`history-status-badge ${order.statusType}`}
                                        >
                                            {order.status}
                                        </span>
                                    </td>
                                    <td className="text-right">
                                        <button type="button" className="btn-order-detail">
                                            Chi tiết
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" className="empty-table-msg">
                                    Không tìm thấy đơn đặt phòng phù hợp.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
};

export default HistoryTable;