import React, { useState } from 'react';
import { createVnPayPayment } from '../api/paymentApi';
import { getErrorMessage } from '../api/client';
import { formatPrice } from '../utils/format';
import '../styles/PaymentVnPayCard.css';

/*
 * Ô "Thanh toán online qua VNPay" trên trang thanh toán.
 * Luồng: bấm nút -> backend tạo giao dịch + URL có chữ ký -> trình duyệt chuyển hẳn sang trang VNPay.
 * Thanh toán xong VNPay tự đưa khách về /payment/vnpay-return (PaymentResultPage).
 */
const PaymentVnPayCard = ({ bookingId, accountId, amount }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handlePay = async () => {
        setLoading(true);
        setError('');
        try {
            const { paymentUrl } = await createVnPayPayment(bookingId, accountId);
            // Rời trang hiện tại sang VNPay (không mở tab mới để VNPay quay về đúng tab này)
            window.location.href = paymentUrl;
        } catch (err) {
            // 503: chưa cấu hình khóa VNPay; 409: đơn hết hạn / không còn chờ thanh toán
            setError(getErrorMessage(err, 'Không tạo được giao dịch VNPay, vui lòng thử lại.'));
            setLoading(false);
        }
    };

    return (
        <section className="payment-card vnpay-card">
            <div className="vnpay-card-text">
                <span className="vnpay-badge">Khuyên dùng</span>
                <h2 className="vnpay-title">Thanh toán online qua VNPay</h2>
                <p className="vnpay-sub">
                    Thẻ ATM nội địa, thẻ quốc tế hoặc quét mã VNPAY-QR. Đơn được xác nhận ngay khi thanh toán thành công,
                    không cần chờ nhân viên đối soát.
                </p>
                {error && <p className="vnpay-error" role="alert">{error}</p>}
            </div>
            <button type="button" className="vnpay-btn" onClick={handlePay} disabled={loading}>
                {loading ? 'Đang chuyển sang VNPay...' : `Thanh toán ${formatPrice(amount)}`}
            </button>
        </section>
    );
};

export default PaymentVnPayCard;
