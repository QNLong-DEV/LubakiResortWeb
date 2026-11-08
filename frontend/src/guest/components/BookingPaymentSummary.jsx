import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import OrderActionModal from './OrderActionModal';
import { formatPrice } from '../data/services';
import { vouchersList } from '../data/vouchers';
import {
    TAX_PERCENT,
    calculateTotals,
    checkVoucher,
    describeVoucher,
    getPaymentBlockers,
    getRoomCost,
    getRoomProblem,
    getServiceCost,
    getServiceQuantity,
} from '../utils/bookingPayment';
import { useCurrentUser } from '../utils/authStore';
import { removeFromCart } from '../utils/cartStore';
import { saveCreatedOrder } from '../utils/orderStore';
import { countNights, loadRoomSchedule } from '../utils/roomAvailability';
import { createBooking, toCreateBookingPayload } from '../api/bookingApi';
import { getErrorMessage } from '../api/client';
import '../styles/BookingPaymentSummary.css';

const CostLine = ({ label, detail, amount, hasProblem = false }) => (
    <div className="cost-line">
        <span className="cost-line-label">
            {label}
            <small className={hasProblem ? 'has-problem' : ''}>{detail}</small>
        </span>
        <strong>{formatPrice(amount)}</strong>
    </div>
);

const BookingPaymentSummary = ({ rooms, services, contact, amountOfPeople }) => {
    const navigate = useNavigate();
    const user = useCurrentUser();
    const [vouchers, setVouchers] = useState(vouchersList);
    const [voucherInput, setVoucherInput] = useState('');
    const [submittedCode, setSubmittedCode] = useState('');
    const [isCancelOpen, setIsCancelOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');

    // Backend chưa chạy thì giữ dữ liệu mẫu để vẫn xem được trang
    useEffect(() => {
        axios.get('http://localhost:8080/api/vouchers/available')
            .then((response) => setVouchers(response.data))
            .catch(() => {});
    }, []);

    const { subtotal } = calculateTotals(rooms, services);

    // Kiểm tra lại mỗi lần đơn đổi vì tiền đơn có thể xuống dưới minValueOfBooking
    const voucherCheck = submittedCode ? checkVoucher(submittedCode, subtotal, vouchers) : null;
    const appliedVoucher = voucherCheck?.voucher ?? null;

    const { roomTotal, serviceTotal, discount, tax, total } = calculateTotals(
        rooms,
        services,
        appliedVoucher
    );

    const discountText = discount > 0 ? `-${formatPrice(discount)}` : formatPrice(0);
    const blockers = getPaymentBlockers(rooms, contact, amountOfPeople);

    // Chỉ gợi ý mã còn dùng được, chưa xét giá trị đơn tối thiểu
    const suggestedVouchers = vouchers.filter(
        (item) => !checkVoucher(item.voucherCode, item.minValueOfBooking, vouchers).error
    );

    // Bấm thanh toán: gọi API tạo đơn PENDING, backend giữ phòng 15 phút và tính lại toàn bộ tiền từ database
    const handleCheckout = async () => {
        if (submitting) return;
        setSubmitting(true);
        setSubmitError('');

        try {
            const server = await createBooking(
                toCreateBookingPayload({
                    accountId: user.accountID,
                    contact,
                    amountOfPeople,
                    rooms,
                    services: services.filter((srv) => getServiceQuantity(srv) > 0),
                    voucherCode: appliedVoucher?.voucherCode,
                })
            );
            const order = saveCreatedOrder({
                server,
                accountId: user.accountID,
                contact,
                amountOfPeople,
                rooms,
                services,
            });
            removeFromCart(rooms.map((room) => room.id));
            navigate(`/payment/${order.id}`, { replace: true });
        } catch (error) {
            setSubmitError(getErrorMessage(error, 'Không tạo được đơn đặt phòng. Vui lòng thử lại.'));
            // Trùng lịch: tải lại lịch các phòng để thông báo dưới từng phòng hiển thị đúng
            if (error?.response?.status === 409) {
                rooms.forEach((room) => room.roomId && loadRoomSchedule(room.roomId, room.id, true));
            }
            setSubmitting(false);
        }
    };

    const handleInputChange = (value) => {
        setVoucherInput(value);
        setSubmittedCode('');
    };

    const applyVoucher = (code) => {
        const normalizedCode = code.trim().toUpperCase();
        setVoucherInput(normalizedCode);
        setSubmittedCode(normalizedCode);
    };

    const handleInputKeyDown = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            applyVoucher(voucherInput);
        }
    };

    const removeVoucher = () => {
        setVoucherInput('');
        setSubmittedCode('');
    };

    return (
        <div className="payment-summary-layout">
            {/* Cột trái: Tổng kết thanh toán chi tiết */}
            <section className="booking-card payment-detail-card">
                <div className="booking-card-header">
                    <div>
                        <h2 className="booking-card-title">Tổng kết thanh toán</h2>
                        <p className="booking-card-sub">
                            Kiểm tra các dòng chi phí trước khi xác nhận
                        </p>
                    </div>
                </div>

                <div className="cost-breakdown-list">
                    {rooms.map((room) => {
                        const problem = getRoomProblem(room);
                        const nights = countNights(room.checkIn, room.checkOut);
                        return (
                            <CostLine
                                key={room.id}
                                label={`${room.id} - ${room.name}`}
                                detail={
                                    problem
                                        ? `Chưa tính tiền. ${problem}`
                                        : `${formatPrice(room.pricePerNight)} × ${nights} đêm`
                                }
                                amount={getRoomCost(room)}
                                hasProblem={Boolean(problem)}
                            />
                        );
                    })}
                    {services.map((srv) => (
                        <CostLine
                            key={srv.serviceId}
                            label={srv.serviceName}
                            detail={`${formatPrice(srv.unitPrice)} × ${getServiceQuantity(srv)}`}
                            amount={getServiceCost(srv)}
                        />
                    ))}
                    {rooms.length === 0 && services.length === 0 && (
                        <p className="cost-empty">Đơn chưa có phòng hoặc dịch vụ nào.</p>
                    )}
                    <div className="cost-line subtotal-line">
                        <span>Tạm tính</span>
                        <strong>{formatPrice(subtotal)}</strong>
                    </div>
                </div>

                <div className="dashed-divider"></div>

                {/* Nhập Voucher */}
                <div className="voucher-group">
                    <label htmlFor="voucher-code">Mã voucher</label>

                    {appliedVoucher ? (
                        <div className="voucher-applied">
                            <div className="voucher-applied-info">
                                <strong>{appliedVoucher.voucherCode}</strong>
                                <span>Đã áp dụng. {describeVoucher(appliedVoucher)}</span>
                            </div>
                            <button type="button" className="voucher-remove-btn" onClick={removeVoucher}>
                                Bỏ mã
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="voucher-input-row">
                                <div className={`voucher-input-box ${voucherCheck ? 'has-error' : ''}`}>
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2" aria-hidden="true">
                                        <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
                                        <path d="M13 5v2" />
                                        <path d="M13 17v2" />
                                        <path d="M13 11v2" />
                                    </svg>
                                    <input
                                        id="voucher-code"
                                        type="text"
                                        maxLength={50}
                                        placeholder="Nhập mã voucher"
                                        autoComplete="off"
                                        value={voucherInput}
                                        onChange={(e) => handleInputChange(e.target.value)}
                                        onKeyDown={handleInputKeyDown}
                                    />
                                </div>
                                <button
                                    type="button"
                                    className="voucher-apply-btn"
                                    disabled={!voucherInput.trim()}
                                    onClick={() => applyVoucher(voucherInput)}
                                >
                                    Áp dụng
                                </button>
                            </div>

                            {voucherCheck && (
                                <p className="voucher-error" role="alert">{voucherCheck.error}</p>
                            )}

                            <div className="voucher-suggestions">
                                {suggestedVouchers.map((item) => (
                                    <button
                                        type="button"
                                        className="voucher-chip"
                                        key={item.id}
                                        onClick={() => applyVoucher(item.voucherCode)}
                                    >
                                        <strong>{item.voucherCode}</strong>
                                        <span>{describeVoucher(item)}</span>
                                        <span>Đơn từ {formatPrice(item.minValueOfBooking)}</span>
                                    </button>
                                ))}
                            </div>
                        </>
                    )}
                </div>

                <div className="discount-line">
                    <span>Giảm giá{appliedVoucher ? ` (${appliedVoucher.voucherCode})` : ''}</span>
                    <strong className={discount > 0 ? 'gold-text' : ''}>{discountText}</strong>
                </div>

                <div className="discount-line">
                    <span>Thuế ({TAX_PERCENT}%)</span>
                    <strong>{formatPrice(tax)}</strong>
                </div>

                <div className="grand-total-line">
                    <span>Tổng thanh toán</span>
                    <strong className="grand-total-amount">{formatPrice(total)}</strong>
                </div>

                <p className="voucher-footnote">
                    Voucher được trừ trên tiền phòng và dịch vụ, không vượt quá mức giảm tối đa của mã, sau đó tính {TAX_PERCENT}% thuế. Tổng thanh toán đã bao gồm thuế.
                </p>
            </section>

            {/* Cột phải: Hộp hành động Thanh toán */}
            <aside className="booking-card payment-action-card">
                <div className="action-card-top">
                    <h3 className="action-card-title">Thanh toán</h3>
                    <button
                        type="button"
                        className="btn-close-circle"
                        aria-label="Hủy đặt phòng"
                        onClick={() => setIsCancelOpen(true)}
                    >
                        ✕
                    </button>
                </div>

                <div className="compact-cost-list">
                    <div className="compact-line">
                        <span>Phòng</span>
                        <strong>{formatPrice(roomTotal)}</strong>
                    </div>
                    <div className="compact-line">
                        <span>Dịch vụ</span>
                        <strong>{formatPrice(serviceTotal)}</strong>
                    </div>
                    <div className="compact-line">
                        <span>Voucher</span>
                        <strong className={discount > 0 ? 'gold-text' : ''}>{discountText}</strong>
                    </div>
                    <div className="compact-line">
                        <span>Thuế ({TAX_PERCENT}%)</span>
                        <strong>{formatPrice(tax)}</strong>
                    </div>
                </div>

                <div className="solid-divider"></div>

                <div className="compact-total-row">
                    <span>Tổng thanh toán</span>
                    <strong className="compact-total-value">{formatPrice(total)}</strong>
                </div>

                <div className="payment-action-buttons">
                    <button
                        type="button"
                        className="btn-dark-cancel"
                        onClick={() => setIsCancelOpen(true)}
                    >
                        Hủy
                    </button>
                    <button
                        type="button"
                        className="btn-gold-checkout"
                        disabled={blockers.length > 0 || submitting}
                        onClick={handleCheckout}
                    >
                        {submitting ? 'Đang tạo đơn...' : <>Thanh toán <span>→</span></>}
                    </button>
                </div>

                {submitError && (
                    <ul className="payment-blockers" role="alert">
                        <li>{submitError}</li>
                    </ul>
                )}

                {blockers.length > 0 && (
                    <ul className="payment-blockers" role="alert">
                        {blockers.map((blocker) => (
                            <li key={blocker}>{blocker}</li>
                        ))}
                    </ul>
                )}

                <p className="terms-note">
                    Bằng việc xác nhận, bạn đồng ý với điều khoản đặt phòng và chính sách hủy phòng của Lubaki Resort.
                </p>
            </aside>

            {isCancelOpen && (
                <OrderActionModal
                    modalType="cancel"
                    orderCode="đặt phòng này"
                    onClose={() => setIsCancelOpen(false)}
                    onConfirm={() => navigate('/rooms')}
                />
            )}
        </div>
    );
};

export default BookingPaymentSummary;
