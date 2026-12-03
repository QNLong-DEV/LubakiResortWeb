import React, { useCallback, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import PaymentTopSection from '../components/PaymentTopSection';
import PaymentOrderSummary from '../components/PaymentOrderSummary';
import PaymentVnPayCard from '../components/PaymentVnPayCard';
import { useMyBooking } from '../hooks/useMyBookings';
import { useCurrentUser } from '../utils/authStore';
import { formatBookingCode, isHoldExpired } from '../utils/bookingFormat';
import '../styles/PaymentPage.css';

/*
 * TRANG THANH TOÁN (/payment/:id) - mở ngay sau khi tạo đơn ở form đặt phòng
 * Luồng:
 *   1. Tải đơn từ API (GET /api/bookings/{id}); đơn của người khác -> backend trả 404 -> về lịch sử.
 *   2. Đơn PENDING còn hạn giữ phòng -> đồng hồ đếm ngược + nút thanh toán VNPay + tóm tắt đơn.
 *      Bấm thanh toán -> sang trang VNPay -> VNPay đưa khách về /payment/vnpay-return (PaymentResultPage).
 *      Thanh toán thành công thì backend tự chuyển đơn sang CONFIRMED.
 *   3. Hết 15 phút hoặc đơn không còn PENDING -> hiện thông báo, mời đặt lại.
 */
const PaymentPage = () => {
    const { id } = useParams();
    const user = useCurrentUser();

    // (1) Đơn lấy từ database
    const { order, loading, error, notFound } = useMyBooking(id, user.accountID);

    // Đồng hồ gọi onExpire khi về 0 -> đổi state để trang vẽ lại và hiện "hết hạn"
    const [, setExpiredAt] = useState(null);
    const handleExpire = useCallback(() => setExpiredAt(Date.now()), []);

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

    const orderCode = formatBookingCode(order);
    const expired = order.status === 'EXPIRED' || isHoldExpired(order);
    const canPay = order.status === 'PENDING' && !expired;

    return (
        <div className="payment-page">
            <Navbar />

            <main className="payment-main-container">
                <div className="payment-page-header">
                    <span className="payment-kicker">THANH TOÁN</span>
                    <h1 className="payment-title">Thanh toán đơn đặt phòng</h1>
                    <p className="payment-subtitle">
                        Vui lòng thanh toán qua VNPay trong vòng 15 phút. Đơn được xác nhận ngay khi thanh toán thành công.
                    </p>
                </div>

                {canPay ? (
                    // (2) Cột trái: đồng hồ + VNPay; cột phải: tóm tắt đơn
                    <div className="payment-bottom-grid">
                        <div className="payment-main-column">
                            <PaymentTopSection expiresAt={order.holdExpiresAt} onExpire={handleExpire} />
                            <PaymentVnPayCard bookingId={order.id} accountId={user.accountID} amount={order.total} />
                        </div>
                        <PaymentOrderSummary order={order} />
                    </div>
                ) : (
                    // (3) Hết hạn hoặc đơn đã sang trạng thái khác
                    <section className="payment-card payment-closed-card" role="status">
                        <h2>Đơn {orderCode} không còn chờ thanh toán</h2>
                        <p>
                            {expired
                                ? 'Đã hết thời hạn giữ phòng 15 phút nên phòng đã được trả lại. Nếu phòng còn trống, bạn có thể thanh toán lại đơn này với giá hiện tại.'
                                : 'Vui lòng xem chi tiết đơn để biết trạng thái hiện tại.'}
                        </p>
                        <div className="payment-closed-actions">
                            {/* UC18: backend đã chuyển đơn sang EXPIRED thì cho thanh toán lại (mở sẵn hộp thoại ở trang chi tiết) */}
                            {order.status === 'EXPIRED' ? (
                                <Link to={`/bookings/${order.id}`} state={{ openRepay: true }} className="payment-action-link primary">
                                    Thanh toán lại
                                </Link>
                            ) : (
                                <Link to="/rooms" className="payment-action-link primary">Chọn phòng lại</Link>
                            )}
                            <Link to={`/bookings/${order.id}`} className="payment-action-link">Xem chi tiết đơn</Link>
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
};

export default PaymentPage;
