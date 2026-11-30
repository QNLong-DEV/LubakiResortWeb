import React, { useCallback, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import PaymentTopSection from '../components/PaymentTopSection';
import PaymentBankInfo from '../components/PaymentBankInfo';
import PaymentOrderSummary from '../components/PaymentOrderSummary';
import { useMyBooking } from '../hooks/useMyBookings';
import { useCurrentUser } from '../utils/authStore';
import { formatBookingCode, isHoldExpired } from '../utils/bookingFormat';
import { isPaymentReported, markPaymentReported } from '../utils/paymentReportStore';
import '../styles/PaymentPage.css';

/*
 * TRANG THANH TOÁN (/payment/:id) - mở ngay sau khi tạo đơn ở form đặt phòng
 * Luồng:
 *   1. Tải đơn từ API (GET /api/bookings/{id}); đơn của người khác -> backend trả 404 -> về lịch sử.
 *   2. Đơn đã báo chuyển khoản -> sang trang xác nhận.
 *   3. Đơn PENDING còn hạn giữ phòng -> hiện đồng hồ đếm ngược, mã QR, thông tin chuyển khoản, tóm tắt đơn.
 *   4. Khách bấm "Tôi đã chuyển khoản" -> ghi nhớ cờ đã báo -> sang trang xác nhận.
 *   5. Hết 15 phút hoặc đơn không còn PENDING -> hiện thông báo, mời đặt lại.
 */
const PaymentPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const user = useCurrentUser();

    // (1) Đơn lấy từ database
    const { order, loading, error, notFound } = useMyBooking(id, user.accountID);

    // Đồng hồ ở PaymentTopSection gọi onExpire khi về 0 -> đổi state để trang vẽ lại và hiện "hết hạn"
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

    // (2) Đã báo chuyển khoản rồi thì không cần thanh toán lại
    if (isPaymentReported(order)) {
        return <Navigate to={`/bookings/${order.id}/confirmation`} replace />;
    }

    const orderCode = formatBookingCode(order);
    const expired = order.status === 'EXPIRED' || isHoldExpired(order);
    const canPay = order.status === 'PENDING' && !expired;

    // (4) Ghi nhớ đã báo chuyển khoản rồi sang trang xác nhận (replace: bấm Back không quay lại trang thanh toán)
    const handleReportPayment = () => {
        markPaymentReported(order.id);
        navigate(`/bookings/${order.id}/confirmation`, { replace: true });
    };

    return (
        <div className="payment-page">
            <Navbar />

            <main className="payment-main-container">
                <div className="payment-page-header">
                    <span className="payment-kicker">THANH TOÁN</span>
                    <h1 className="payment-title">Thanh toán chuyển khoản ngân hàng</h1>
                    <p className="payment-subtitle">
                        Vui lòng chuyển khoản theo thông tin dưới đây trong vòng 15 phút. Nhân viên sẽ kiểm tra giao dịch và xác nhận đơn đặt phòng của bạn.
                    </p>
                </div>

                {canPay ? (
                    <>
                        {/* (3a) Đồng hồ đếm ngược theo holdExpiresAt + mã QR */}
                        <PaymentTopSection orderCode={orderCode} expiresAt={order.holdExpiresAt} onExpire={handleExpire} />

                        {/* (3b) Thông tin chuyển khoản + tóm tắt đơn */}
                        <div className="payment-bottom-grid">
                            <PaymentBankInfo
                                amount={order.total}
                                transferContent={`${orderCode} / ${order.contact.fullName}`}
                                onReportPayment={handleReportPayment}
                            />
                            <PaymentOrderSummary order={order} />
                        </div>
                    </>
                ) : (
                    // (5) Hết hạn hoặc đơn đã sang trạng thái khác
                    <section className="payment-card payment-closed-card" role="status">
                        <h2>Đơn {orderCode} không còn chờ thanh toán</h2>
                        <p>
                            {expired
                                ? 'Đã hết thời hạn giữ phòng 15 phút nên phòng đã được trả lại. Vui lòng tạo đơn mới nếu muốn tiếp tục.'
                                : 'Vui lòng xem chi tiết đơn để biết trạng thái hiện tại.'}
                        </p>
                        <div className="payment-closed-actions">
                            <Link to="/rooms" className="payment-action-link primary">Chọn phòng lại</Link>
                            <Link to={`/bookings/${order.id}`} className="payment-action-link">Xem chi tiết đơn</Link>
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
};

export default PaymentPage;
