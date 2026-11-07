import React from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { formatPrice } from '../data/services';
import { useCurrentUser } from '../utils/authStore';
import { bookingStatusLabels, formatBookingCode, getOrder } from '../utils/orderStore';
import { formatDate } from '../utils/roomAvailability';
import '../styles/PaymentPage.css';

const BookingConfirmationPage = () => {
    const { id } = useParams();
    const user = useCurrentUser();
    const order = getOrder(id);

    if (!order || order.accountId !== user.accountID) {
        return <Navigate to="/bookinghistory" replace />;
    }
    // Chưa báo chuyển khoản thì quay lại bước thanh toán
    if (order.status === 'PENDING' && !order.paymentReported) {
        return <Navigate to={`/payment/${order.id}`} replace />;
    }

    return (
        <div className="payment-page">
            <Navbar />

            <main className="payment-main-container">
                <div className="payment-page-header">
                    <span className="payment-kicker">XÁC NHẬN ĐẶT PHÒNG</span>
                    <h1 className="payment-title">Cảm ơn bạn, đơn đã được ghi nhận</h1>
                    <p className="payment-subtitle">
                        Nhân viên sẽ kiểm tra giao dịch chuyển khoản và xác nhận đơn. Thông tin sẽ được gửi tới {order.contact.email}.
                    </p>
                </div>

                <section className="payment-card confirmation-card">
                    <div className="confirmation-row">
                        <span>Mã đặt phòng</span>
                        <strong>{formatBookingCode(order)}</strong>
                    </div>
                    <div className="confirmation-row">
                        <span>Trạng thái đơn</span>
                        <strong className="confirmation-status">{bookingStatusLabels[order.status]}</strong>
                    </div>
                    <div className="confirmation-row">
                        <span>Khách hàng</span>
                        <strong>{order.contact.fullName}</strong>
                    </div>
                    <div className="confirmation-row">
                        <span>Số khách</span>
                        <strong>{order.amountOfPeople} khách</strong>
                    </div>
                    {order.rooms.map((room) => (
                        <div className="confirmation-row" key={room.id}>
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
