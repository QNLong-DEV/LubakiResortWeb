import React, { useCallback, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import PaymentTopSection from '../components/PaymentTopSection';
import PaymentBankInfo from '../components/PaymentBankInfo';
import PaymentOrderSummary from '../components/PaymentOrderSummary';
import { useCurrentUser } from '../utils/authStore';
import { formatBookingCode, getOrder, reportPayment } from '../utils/orderStore';
import '../styles/PaymentPage.css';

const PaymentPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const user = useCurrentUser();
    // Đổi giá trị này để đọc lại đơn khi hết thời hạn giữ phòng
    const [, setExpiredAt] = useState(null);
    const handleExpire = useCallback(() => setExpiredAt(Date.now()), []);

    const order = getOrder(id);

    if (!order || order.accountId !== user.accountID) {
        return <Navigate to="/bookinghistory" replace />;
    }
    if (order.paymentReported) {
        return <Navigate to={`/bookings/${order.id}/confirmation`} replace />;
    }

    const orderCode = formatBookingCode(order);

    const handleReportPayment = () => {
        reportPayment(order.id);
        navigate(`/bookings/${order.id}/confirmation`, { replace: true });
    };

    return (
        <div className="payment-page">
            <Navbar />

            <main className="payment-main-container">
                {/* Tiêu đề trang */}
                <div className="payment-page-header">
                    <span className="payment-kicker">THANH TOÁN</span>
                    <h1 className="payment-title">Thanh toán chuyển khoản ngân hàng</h1>
                    <p className="payment-subtitle">
                        Vui lòng chuyển khoản theo thông tin dưới đây trong vòng 15 phút. Nhân viên sẽ kiểm tra giao dịch và xác nhận đơn đặt phòng của bạn.
                    </p>
                </div>

                {order.status === 'PENDING' ? (
                    <>
                        {/* Hàng 1: Thời hạn thanh toán & Mã QR */}
                        <PaymentTopSection
                            orderCode={orderCode}
                            expiresAt={order.holdExpiresAt}
                            onExpire={handleExpire}
                        />

                        {/* Hàng 2: Thông tin chuyển khoản & Tổng kết đơn đặt phòng */}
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
                    <section className="payment-card payment-closed-card" role="status">
                        <h2>Đơn {orderCode} không còn chờ thanh toán</h2>
                        <p>
                            {order.cancelledByExpiry
                                ? 'Đã hết thời hạn giữ phòng 15 phút nên đơn đã tự động hủy và phòng đã được trả lại. Vui lòng tạo đơn mới nếu muốn tiếp tục.'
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
