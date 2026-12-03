import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import OrderActionModal from './OrderActionModal';
import ConfirmDialog from './ConfirmDialog';
import { PRICE_RULE_TEXT, getSurchargeNights, summarizeStayPrice } from './StayPriceBreakdown';
import {
    TAX_PERCENT,
    calculateTotals,
    describeVoucher,
    getPaymentBlockers,
    getRoomCost,
    getRoomProblem,
    getServiceCost,
    getServiceQuantity,
} from '../utils/bookingPayment';
import { useCurrentUser } from '../utils/authStore';
import { removeFromCart } from '../utils/cartStore';
import { countNights, loadRoomSchedule } from '../utils/roomAvailability';
import { createBooking, quoteBooking, toCreateBookingPayload, toQuotePayload } from '../api/bookingApi';
import { fetchAvailableVouchers } from '../api/voucherApi';
import { getErrorMessage } from '../api/client';
import { formatPrice } from '../utils/format';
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
    const [vouchers, setVouchers] = useState([]);
    const [voucherInput, setVoucherInput] = useState('');
    // Mã khách đã bấm áp dụng; voucherQuote là kết quả backend kiểm tra mã đó: { code, error, discount }
    const [appliedCode, setAppliedCode] = useState('');
    const [voucherQuote, setVoucherQuote] = useState(null);
    const [checkingVoucher, setCheckingVoucher] = useState(false);
    const [isCancelOpen, setIsCancelOpen] = useState(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false); // hỏi lại khách trước khi tạo đơn
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');

    // Gợi ý mã: backend đã bỏ các mã hết hạn, hết lượt và mã tài khoản này đã dùng
    const loadVouchers = useCallback(() => {
        fetchAvailableVouchers(user?.accountID)
            .then(setVouchers)
            .catch(() => setVouchers([]));
    }, [user?.accountID]);

    useEffect(() => {
        loadVouchers();
    }, [loadVouchers]);

    const billableServices = services.filter((srv) => getServiceQuantity(srv) > 0);

    // Ghi chú lý do tăng giá (QTA-05): mỗi phòng một dòng, liệt kê các đêm cuối tuần / lễ
    const surchargeNotes = rooms
        .filter((room) => !getRoomProblem(room))
        .map((room) => {
            const raised = getSurchargeNights(room.pricePerNight, room.checkIn, room.checkOut);
            return raised.length === 0
                ? null
                : `${room.id}: ${raised.map((n) => `đêm ${n.label} – ${n.reason}`).join('; ')}`;
        })
        .filter(Boolean);
    // Chỉ báo giá khi mọi phòng đã có ngày hợp lệ, phòng lỗi thì backend báo lỗi cả đơn
    const canQuote = rooms.length > 0 && rooms.every((room) => !getRoomProblem(room));
    const quoteKey = JSON.stringify(toQuotePayload({
        accountId: user?.accountID,
        rooms,
        services: billableServices,
        voucherCode: appliedCode,
    }));

    // Backend kiểm tra mã (QTB-01, QTB-02) và tính mức giảm (QTB-03).
    // Chạy lại khi đơn thay đổi vì tiền đơn có thể xuống dưới giá trị tối thiểu của mã
    useEffect(() => {
        if (!appliedCode) {
            setVoucherQuote(null);
            setCheckingVoucher(false);
            return undefined;
        }
        if (!canQuote) {
            setVoucherQuote({
                code: appliedCode,
                error: 'Vui lòng chọn phòng và ngày lưu trú hợp lệ trước khi áp dụng mã voucher.',
            });
            setCheckingVoucher(false);
            return undefined;
        }

        let ignore = false;
        setCheckingVoucher(true);
        // Đợi khách ngừng sửa đơn một chút rồi mới gọi API, tránh gửi request mỗi lần gõ phím
        const timer = setTimeout(async () => {
            try {
                const quote = await quoteBooking(JSON.parse(quoteKey));
                if (!ignore) {
                    setVoucherQuote({ code: appliedCode, error: quote.voucherError, discount: quote.discountAmount });
                }
            } catch (error) {
                if (!ignore) {
                    setVoucherQuote({
                        code: appliedCode,
                        error: getErrorMessage(error, 'Không kiểm tra được mã voucher, vui lòng thử lại.'),
                    });
                }
            } finally {
                if (!ignore) setCheckingVoucher(false);
            }
        }, 400);

        return () => {
            ignore = true;
            clearTimeout(timer);
        };
    }, [appliedCode, canQuote, quoteKey]);

    const currentQuote = voucherQuote?.code === appliedCode ? voucherQuote : null;
    const voucherError = currentQuote?.error || '';
    const appliedVoucher = currentQuote && !currentQuote.error
        ? vouchers.find((item) => item.voucherCode === appliedCode) ?? { voucherCode: appliedCode }
        : null;
    const appliedDescription = appliedVoucher?.discountPercent != null
        ? describeVoucher(appliedVoucher)
        : `Giảm ${formatPrice(currentQuote?.discount ?? 0)}`;

    const { roomTotal, serviceTotal, subtotal, discount, tax, total } = calculateTotals(
        rooms,
        services,
        appliedVoucher ? currentQuote.discount : 0
    );

    const discountText = discount > 0 ? `-${formatPrice(discount)}` : formatPrice(0);
    const blockers = getPaymentBlockers(rooms, contact, amountOfPeople);

    const suggestedVouchers = vouchers;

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
                    services: billableServices,
                    voucherCode: appliedVoucher?.voucherCode,
                })
            );
            // Đơn đã nằm trong database: bỏ các phòng vừa đặt khỏi giỏ rồi sang trang thanh toán.
            // Trang thanh toán tự tải lại đơn qua API nên không cần lưu bản sao ở trình duyệt.
            removeFromCart(rooms.map((room) => room.id));
            navigate(`/payment/${server.bookingId}`, { replace: true });
        } catch (error) {
            const message = getErrorMessage(error, 'Không tạo được đơn đặt phòng. Vui lòng thử lại.');
            setSubmitError(message);
            // Mã còn hợp lệ lúc áp dụng nhưng vừa hết lượt / đã được dùng ở đơn khác: bỏ phần giảm giá và báo lỗi tại ô voucher
            if (appliedVoucher && error?.response?.status === 400 && /mã|voucher/i.test(message)) {
                setVoucherQuote({ code: appliedCode, error: message });
                loadVouchers();
            }
            // Trùng lịch: tải lại lịch các phòng để thông báo dưới từng phòng hiển thị đúng
            if (error?.response?.status === 409) {
                rooms.forEach((room) => room.roomId && loadRoomSchedule(room.roomId, room.id, true));
            }
            setSubmitting(false);
            setIsConfirmOpen(false); // đóng hộp xác nhận để khách thấy lỗi ngay trên trang
        }
    };

    const handleInputChange = (value) => {
        setVoucherInput(value);
        setAppliedCode('');
    };

    const applyVoucher = (code) => {
        const normalizedCode = code.trim().toUpperCase();
        if (!normalizedCode) return;
        setVoucherInput(normalizedCode);
        setAppliedCode(normalizedCode);
    };

    const handleInputKeyDown = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            applyVoucher(voucherInput);
        }
    };

    const removeVoucher = () => {
        setVoucherInput('');
        setAppliedCode('');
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
                                        : summarizeStayPrice(room.pricePerNight, room.checkIn, room.checkOut)
                                            || `${formatPrice(room.pricePerNight)} × ${nights} đêm`
                                }
                                amount={getRoomCost(room)}
                                hasProblem={Boolean(problem)}
                            />
                        );
                    })}
                    {surchargeNotes.length > 0 && (
                        <div className="cost-surcharge-note" role="note">
                            <strong>Lý do tăng giá</strong>
                            <ul>
                                {surchargeNotes.map((note) => <li key={note}>{note}</li>)}
                            </ul>
                            <p>{PRICE_RULE_TEXT}</p>
                        </div>
                    )}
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
                                <span>Đã áp dụng. {appliedDescription}{checkingVoucher ? ' · Đang cập nhật...' : ''}</span>
                            </div>
                            <button type="button" className="voucher-remove-btn" onClick={removeVoucher}>
                                Bỏ mã
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="voucher-input-row">
                                <div className={`voucher-input-box ${voucherError ? 'has-error' : ''}`}>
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
                                    disabled={!voucherInput.trim() || checkingVoucher}
                                    onClick={() => applyVoucher(voucherInput)}
                                >
                                    {checkingVoucher ? 'Đang kiểm tra...' : 'Áp dụng'}
                                </button>
                            </div>

                            {voucherError && (
                                <p className="voucher-error" role="alert">{voucherError}</p>
                            )}

                            <div className="voucher-suggestions">
                                {suggestedVouchers.map((item) => (
                                    <button
                                        type="button"
                                        className="voucher-chip"
                                        key={item.id}
                                        disabled={checkingVoucher}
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
                        disabled={blockers.length > 0 || submitting || checkingVoucher}
                        onClick={() => { setSubmitError(''); setIsConfirmOpen(true); }}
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

            <ConfirmDialog
                open={isConfirmOpen}
                title="Bạn có muốn đặt phòng không?"
                message="Sau khi đồng ý, hệ thống tạo đơn và giữ phòng cho bạn trong 15 phút để thanh toán qua VNPay."
                details={[
                    ['Số phòng', `${rooms.length} phòng`],
                    ['Số khách', `${amountOfPeople} khách`],
                    ...(appliedVoucher ? [['Voucher', appliedVoucher.voucherCode]] : []),
                    ['Tổng thanh toán', formatPrice(total)],
                ]}
                note="Quá 15 phút chưa thanh toán, đơn sẽ tự hết hạn và phòng được mở lại cho khách khác."
                confirmLabel="Đồng ý đặt phòng"
                busyLabel="Đang tạo đơn..."
                busy={submitting}
                onConfirm={handleCheckout}
                onClose={() => setIsConfirmOpen(false)}
            />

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
