import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import PaymentTopSection from '../components/PaymentTopSection';
import PaymentBankInfo from '../components/PaymentBankInfo';
import PaymentOrderSummary from '../components/PaymentOrderSummary';
import { calculateTotals } from '../utils/bookingPayment';
import '../styles/PaymentPage.css';

const PaymentPage = () => {
    const order = useLocation().state?.order;

    // Trang này chỉ có dữ liệu khi đi từ form đặt phòng sang
    if (!order) {
        return <Navigate to="/bookingform" replace />;
    }

    const totals = calculateTotals(order.rooms, order.services, order.voucher);

    return (
        <div className="payment-page">
            <Navbar />

            <main className="payment-main-container">
                {/* Tiêu đề trang */}
                <div className="payment-page-header">
                    <span className="payment-kicker">THANH TOÁN</span>
                    <h1 className="payment-title">Thanh toán chuyển khoản ngân hàng</h1>
                    <p className="payment-subtitle">
                        Vui lòng chuyển khoản theo thông tin dưới đây trong vòng 15 phút. Mã đặt phòng và nội dung chuyển khoản phải trùng khớp để hệ thống xác nhận thanh toán tự động.
                    </p>
                </div>

                {/* Hàng 1: Thời hạn thanh toán & Mã QR */}
                <PaymentTopSection />

                {/* Hàng 2: Thông tin chuyển khoản & Tổng kết đơn đặt phòng */}
                <div className="payment-bottom-grid">
                    <PaymentBankInfo amount={totals.total} customerName={order.contact.fullName} />
                    <PaymentOrderSummary order={order} totals={totals} />
                </div>
            </main>
        </div>
    );
};

export default PaymentPage;