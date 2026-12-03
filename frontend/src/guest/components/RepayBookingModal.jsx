import React, { useEffect, useState } from 'react';
import { previewRepay, repayBooking } from '../api/bookingApi';
import { fetchAvailableVouchers } from '../api/voucherApi';
import { getErrorMessage } from '../api/client';
import { formatPrice } from '../utils/format';
import '../styles/OrderActionModal.css';
import '../styles/RepayBookingModal.css';

/*
 * THANH TOÁN LẠI ĐƠN HẾT HẠN (UC18, QTC-02)
 *   1. Mở hộp thoại: tải voucher còn dùng được và báo giá lại theo giá hiện tại (mặc định giữ mã cũ của đơn).
 *   2. Đổi voucher -> báo giá lại. Mã không còn dùng được thì báo lỗi, khách chọn mã khác hoặc bỏ voucher
 *      (hệ thống không tự bỏ voucher).
 *   3. Phòng đã có người khác đặt / ngày nhận phòng đã qua -> không cho thanh toán lại, mời đặt đơn mới.
 *   4. Xác nhận -> backend đưa đơn về PENDING, giữ phòng 15 phút -> sang trang thanh toán VNPay.
 */
const RepayBookingModal = ({ order, accountId, onClose, onDone }) => {
    const [voucherCode, setVoucherCode] = useState(order.voucherCode ?? '');
    const [vouchers, setVouchers] = useState([]);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchAvailableVouchers(accountId).then(setVouchers).catch(() => setVouchers([]));
    }, [accountId]);

    // Báo giá lại mỗi khi đổi voucher
    useEffect(() => {
        let ignore = false;
        setLoading(true);
        setError('');
        previewRepay(order.id, accountId, voucherCode)
            .then((data) => { if (!ignore) setPreview(data); })
            .catch((err) => { if (!ignore) { setPreview(null); setError(getErrorMessage(err, 'Không tính được giá mới, vui lòng thử lại.')); } })
            .finally(() => { if (!ignore) setLoading(false); });
        return () => { ignore = true; };
    }, [order.id, accountId, voucherCode]);

    const roomProblems = (preview?.rooms ?? []).filter((room) => room.problem);
    const voucherError = voucherCode && preview?.voucherError;
    const canConfirm = Boolean(preview) && !loading && !submitting && roomProblems.length === 0 && !voucherError;

    // Danh sách lựa chọn: không dùng voucher, mã cũ của đơn (nếu không còn trong danh sách), các mã còn dùng được
    const codes = vouchers.map((v) => v.voucherCode);
    const options = [
        ...(order.voucherCode && !codes.includes(order.voucherCode) ? [{ code: order.voucherCode, label: `${order.voucherCode} (mã cũ của đơn)` }] : []),
        ...vouchers.map((v) => ({ code: v.voucherCode, label: `${v.voucherCode} · giảm ${v.discountPercent}%` })),
    ];

    const handleConfirm = async () => {
        setSubmitting(true);
        setError('');
        try {
            const res = await repayBooking(order.id, accountId, voucherCode);
            onDone(res.bookingId);
        } catch (err) {
            setError(getErrorMessage(err, 'Không thanh toán lại được, vui lòng thử lại.'));
            setSubmitting(false);
        }
    };

    return (
        <div className="order-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && !submitting && onClose()}>
            <div className="order-modal-box repay-modal" role="dialog" aria-modal="true" aria-labelledby="repay-title">
                <h3 id="repay-title" className="modal-heading">Thanh toán lại đơn #{order.id}</h3>
                <p className="modal-sub">
                    Đơn đã hết thời hạn giữ phòng. Giá được tính lại theo giá hiện tại; sau khi xác nhận, phòng được giữ thêm 15 phút để bạn thanh toán qua VNPay.
                </p>

                <label className="repay-field">
                    <span>Voucher</span>
                    <select value={voucherCode} onChange={(e) => setVoucherCode(e.target.value)} disabled={submitting}>
                        <option value="">Không dùng voucher</option>
                        {options.map((o) => <option key={o.code} value={o.code}>{o.label}</option>)}
                    </select>
                </label>
                {voucherError && (
                    <p className="repay-error" role="alert">
                        Voucher {voucherCode} không còn dùng được: {preview.voucherError} Vui lòng chọn voucher khác hoặc thanh toán không dùng voucher.
                    </p>
                )}

                {roomProblems.length > 0 && (
                    <div className="repay-error" role="alert">
                        {roomProblems.map((room) => <p key={room.roomId}>Phòng {room.roomNumber}: {room.problem}</p>)}
                        <p>Đơn không thể thanh toán lại, vui lòng đặt đơn mới.</p>
                    </div>
                )}

                {loading && <p className="modal-sub">Đang tính giá mới...</p>}
                {!loading && preview && (
                    <dl className="repay-costs">
                        <div><dt>Tiền phòng</dt><dd>{formatPrice(preview.roomTotal)}</dd></div>
                        <div><dt>Dịch vụ</dt><dd>{formatPrice(preview.serviceTotal)}</dd></div>
                        {Number(preview.discountAmount) > 0 && (
                            <div><dt>Giảm giá {preview.voucherCode}</dt><dd>-{formatPrice(preview.discountAmount)}</dd></div>
                        )}
                        <div><dt>Thuế ({Number(preview.taxPercent)}%)</dt><dd>{formatPrice(preview.taxAmount)}</dd></div>
                        <div className="repay-total"><dt>Tổng thanh toán</dt><dd>{formatPrice(preview.total)}</dd></div>
                        {Number(preview.total) !== Number(order.total) && (
                            <div className="repay-old"><dt>Tổng của đơn trước đây</dt><dd>{formatPrice(order.total)}</dd></div>
                        )}
                    </dl>
                )}

                {error && <p className="repay-error" role="alert">{error}</p>}

                <div className="modal-actions">
                    <button type="button" className="btn-modal-dark" onClick={onClose} disabled={submitting}>Đóng</button>
                    <button type="button" className="btn-modal-gold" onClick={handleConfirm} disabled={!canConfirm}>
                        {submitting ? 'Đang xử lý...' : 'Xác nhận và thanh toán'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default RepayBookingModal;
