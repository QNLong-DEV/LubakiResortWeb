import React from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useMyBooking } from '../hooks/useMyBookings';
import { useCurrentUser } from '../utils/authStore';
import { bookingStatusLabels, formatBookingCode } from '../utils/bookingFormat';
import { isPaymentReported } from '../utils/paymentReportStore';
import { formatDate, formatPrice } from '../utils/format';
import '../styles/PaymentPage.css';

/*
 * TRANG XÁC NHẬN ĐẶT PHÒNG (/bookings/:id/confirmation) - sau khi khách bấm "Tôi đã chuyển khoản"
 * Luồng:
 *   1. Tải đơn từ API; đơn của người khác -> 404 -> về lịch sử.
 *   2. Đơn còn PENDING mà chưa báo chuyển khoản -> quay lại trang thanh toán.
 *   3. Hiện tóm tắt: mã đơn, trạng thái, khách, các phòng, tổng tiền.
 */
const BookingConfirmationPage = () => {
    const { id } = useParams();
    const user = useCurrentUser();

    // (1) Đơn lấy từ database
    const { order, loading, error, notFound } = useMyBooking(id, user.accountID);

    if (notFound) return <Navigate to="/bookinghistory" replace />;
    if (loading || error) {
        return (
            <div className="payment-page">
                <Navbar />
                <main className="payment-main-container">
                    <p className="payment-subtitle">{loading ? 'Đang tải đơn đặt phòng...' : error}</p>
                </main>
            </div>
        );
    }

    // (2) Chưa báo chuyển khoản thì quay lại bước thanh toán
    if (order.status === 'PENDING' && !isPaymentReported(order)) {
        return <Navigate to={`/payment/${order.id}`} replace />;
    }

    // (3) Tóm tắt đơn
    return (
        <div className="payment-page">
            <Navbar />

            <main className="payment-main-container">
                <div className="payment-page-header">
                    <span className="payment-kicker">XÁC NHẬN ĐẶT PHÒNG</span>
                    <h1 className="payment-title">Cảm ơn bạn, đơn đã được ghi nhận</h1>
                    <p className="payment-subtitle">
                        {/* Đơn đã CONFIRMED (trả qua VNPay hoặc nhân viên đã đối soát) thì không còn phải chờ */}
                        {order.status === 'CONFIRMED'
                            ? `Đơn đã được xác nhận thanh toán. Thông tin sẽ được gửi tới ${order.contact.email}.`
                            : `Nhân viên sẽ kiểm tra giao dịch chuyển khoản và xác nhận đơn. Thông tin sẽ được gửi tới ${order.contact.email}.`}
                    </p>
                </div>

                <section className="payment-card confirmation-card">
                    <div className="confirmation-row">
                        <span>Mã đặt phòng</span>
                        <strong>{formatBookingCode(order)}</strong>
                    </div>
                    <div className="confirmation-row">
                        <span>Trạng thái đơn</span>
                        <strong className="confirmation-status">{bookingStatusLabels[order.status] ?? order.status}</strong>
                    </div>
                    <div className="confirmation-row">
                        <span>Khách hàng</span>
                        <strong>{order.contact.fullName}</strong>
                    </div>
                    <div className="confirmation-row">
                        <span>Số khách</span>
                        <strong>{order.amountOfPeople} khách</strong>
                    </div>
                    {/* Mỗi phòng một dòng: mã phòng + ngày lưu trú */}
                    {order.rooms.map((room) => (
                        <div className="confirmation-row" key={room.detailId ?? room.id}>
                            <span>{room.id}</span>
                            <strong>{formatDate(room.checkIn)} — {formatDate(room.checkOut)}</strong>
                        </div>
                    ))}
                    <div className="confirmation-row confirmation-total">
                        <span>Tổng thanh toán</span>
                        <strong>{formatPrice(order.total)}</strong>
                    </div>

                    <div className="payment-closed-actions">
                        <Link to={`/bookings/${order.id}`} className="payment-action-link primary">Xem chi tiết đơn</Link>
                        <Link to="/bookinghistory" className="payment-action-link">Lịch sử đặt phòng</Link>
                        <Link to="/home" className="payment-action-link">Về trang chủ</Link>
                    </div>
                </section>
            </main>
        </div>
    );
};

export default BookingConfirmationPage;
