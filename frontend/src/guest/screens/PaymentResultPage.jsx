import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { confirmVnPayReturn } from '../api/paymentApi';
import { getErrorMessage } from '../api/client';
import { useCurrentUser } from '../utils/authStore';
import { formatPrice } from '../utils/format';
import '../styles/PaymentPage.css';
import '../styles/PaymentVnPayCard.css';

/*
 * TRANG KẾT QUẢ VNPAY (/payment/vnpay-return?vnp_...) - VNPay chuyển khách về đây sau khi thanh toán
 * Luồng:
 *   1. Lấy nguyên chuỗi tham số VNPay gắn trên URL (có chữ ký vnp_SecureHash).
 *   2. Gửi cho backend: backend kiểm chữ ký, ghi nhận kết quả (nếu IPN chưa ghi), trả trạng thái cuối cùng.
 *   3. Hiển thị: thành công / thất bại / đang chờ. Trang KHÔNG tự quyết định kết quả từ tham số URL,
 *      vì khách có thể sửa URL; chỉ tin kết quả backend trả về.
 */
const ICONS = { SUCCESS: ['success', '✓'], FAILED: ['failed', '✕'], PENDING: ['pending', '…'] };

const PaymentResultPage = () => {
    const { search } = useLocation();
    const user = useCurrentUser();
    const [state, setState] = useState({ loading: true, error: '', result: null });

    useEffect(() => {
        let active = true;
        confirmVnPayReturn(search, user.accountID)
            .then((result) => active && setState({ loading: false, error: '', result }))
            .catch((err) => active && setState({
                loading: false,
                result: null,
                error: getErrorMessage(err, 'Không kiểm tra được kết quả thanh toán.'),
            }));
        return () => { active = false; };
    }, [search, user.accountID]);

    const { loading, error, result } = state;
    const paid = result?.status === 'SUCCESS' && !result.needsRefund;
    // Tiền đã trừ nhưng phải hoàn (đơn hết hạn, hoặc đơn đã sửa sang số tiền mới): không hiện dấu thành công
    const [iconClass, iconChar] = result?.needsRefund ? ICONS.PENDING : (ICONS[result?.status] ?? ICONS.PENDING);
    // Đơn vẫn chờ thanh toán (giao dịch lỗi, hoặc trả theo giá cũ sau khi sửa đơn): mời thanh toán lại
    const canPayAgain = result?.bookingStatus === 'PENDING' && (result.status === 'FAILED' || result.needsRefund);

    return (
        <div className="payment-page">
            <Navbar />
            <main className="payment-main-container">
                <section className="payment-card vnpay-result-card" role="status">
                    {loading && <p className="payment-subtitle">Đang kiểm tra kết quả thanh toán với VNPay...</p>}
                    {error && <p className="payment-subtitle">{error}</p>}

                    {result && (
                        <>
                            <div className={`vnpay-result-icon ${iconClass}`}>{iconChar}</div>
                            <h1 className="payment-title">
                                {paid ? 'Thanh toán thành công' : result.status === 'FAILED' ? 'Thanh toán chưa thành công' : 'Kết quả thanh toán'}
                            </h1>
                            <p className="payment-subtitle">{result.message}</p>

                            <div className="vnpay-result-facts">
                                <div><span>Mã đơn</span><strong>#{result.bookingId}</strong></div>
                                <div><span>Số tiền</span><strong>{formatPrice(result.amount)}</strong></div>
                                {result.bankCode && <div><span>Ngân hàng</span><strong>{result.bankCode}</strong></div>}
                                {result.transactionNo && <div><span>Mã giao dịch VNPay</span><strong>{result.transactionNo}</strong></div>}
                                <div><span>Mã giao dịch Lubaki</span><strong>{result.txnRef}</strong></div>
                            </div>
                        </>
                    )}

                    <div className="payment-closed-actions" style={{ justifyContent: 'center' }}>
                        {result && (
                            <Link to={`/bookings/${result.bookingId}`} className="payment-action-link primary">Xem chi tiết đơn</Link>
                        )}
                        {canPayAgain && (
                            <Link to={`/payment/${result.bookingId}`} className="payment-action-link">
                                {result.needsRefund ? 'Thanh toán theo số tiền mới' : 'Thanh toán lại'}
                            </Link>
                        )}
                        <Link to="/bookinghistory" className="payment-action-link">Lịch sử đặt phòng</Link>
                    </div>
                </section>
            </main>
        </div>
    );
};

export default PaymentResultPage;
