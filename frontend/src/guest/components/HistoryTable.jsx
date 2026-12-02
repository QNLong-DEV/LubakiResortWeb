import React from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDate, formatPrice } from '../utils/format';
import { bookingStatusBadgeClasses, bookingStatusLabels, formatBookingCode } from '../utils/bookingFormat';
import '../styles/HistoryTable.css';

// Một đơn có nhiều phòng nên lấy từ ngày nhận sớm nhất đến ngày trả muộn nhất
const getStayPeriod = (rooms) => {
    const checkIn = rooms.map((room) => room.checkIn).sort()[0];
    const checkOut = rooms.map((room) => room.checkOut).sort().at(-1);
    return `${formatDate(checkIn)} - ${formatDate(checkOut)}`;
};

// updatedIds: các đơn vừa đổi trạng thái mà khách chưa xem (tô nổi, yêu cầu 8)
const HistoryTable = ({ bookings, updatedIds = [] }) => {
    const navigate = useNavigate();

    return (
        <section className="history-table-card">
            <div className="history-table-responsive">
                <table className="history-table">
                    <thead>
                        <tr>
                            <th>Mã đơn hàng</th>
                            <th>Ngày đặt</th>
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
                                <tr key={order.id} className={updatedIds.includes(order.id) ? 'history-row-updated' : undefined}>
                                    <td className="order-id-cell">{formatBookingCode(order)}</td>
                                    <td>{new Date(order.createdAt).toLocaleDateString('vi-VN')}</td>
                                    <td className="room-count-cell">{order.rooms.length}</td>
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
                                            <span>{getStayPeriod(order.rooms)}</span>
                                        </div>
                                    </td>
                                    <td className="total-cost-cell">{formatPrice(order.total)}</td>
                                    <td>
                                        <span
                                            className={`history-status-badge ${bookingStatusBadgeClasses[order.status]}`}
                                        >
                                            {bookingStatusLabels[order.status]}
                                        </span>
                                        {updatedIds.includes(order.id) && (
                                            <small className="history-updated-tag">Vừa cập nhật</small>
                                        )}
                                        {order.cancellation && (
                                            <small className="history-cancel-reason">
                                                Lý do: {order.cancellation.reason}
                                            </small>
                                        )}
                                    </td>
                                    <td className="text-right">
                                        <button
                                            type="button"
                                            className="btn-order-detail"
                                            onClick={() => navigate(`/bookings/${order.id}`)}
                                        >
                                            Chi tiết
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="7" className="empty-table-msg">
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
