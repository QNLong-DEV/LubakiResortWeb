import React, { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { cancelBooking, fetchCancellationQuote } from '../api/bookingApi';
import ConfirmDialog from '../components/ConfirmDialog';
import { getErrorMessage } from '../api/client';
import { useMyBooking } from '../hooks/useMyBookings';
import { useCurrentUser } from '../utils/authStore';
import {
    REFUND_PROCESSING_TIME,
    calculateCancellation,
    canCancelOrder,
    cancellationTiers,
    getCheckInDate,
    getCheckOutDate,
} from '../utils/cancellationPolicy';
import { countNights } from '../utils/roomAvailability';
import { formatDate, formatPrice } from '../utils/format';
import { formatBookingCode, getOrderCosts } from '../utils/bookingFormat';
import { LockIcon } from '../components/common/Icons';
import '../styles/CancelBookingPage.css';

const OTHER_REASON = 'Lý do khác';

const cancelReasons = [
    'Thay đổi kế hoạch cá nhân',
    'Thay đổi lịch công tác',
    'Lý do sức khỏe',
    'Đặt nhầm ngày hoặc nhầm phòng',
    'Tìm được lựa chọn phù hợp hơn',
    OTHER_REASON,
];

const noAccountMessages = {
    UNPAID: 'Đơn chưa có giao dịch thanh toán nên không có khoản cần hoàn về tài khoản.',
    PAID: 'Chưa ghi nhận tài khoản thanh toán của đơn này. Bộ phận kế toán sẽ liên hệ với bạn để hoàn tiền.',
};

const getSummaryNote = ({ paymentState, daysBeforeCheckIn }) => {
    if (paymentState === 'UNPAID') {
        return 'Đơn chưa thanh toán nên không phát sinh phí hủy và không có khoản hoàn lại.';
    }
    const timing = daysBeforeCheckIn === 0
        ? 'Hôm nay là ngày check-in.'
        : `Còn ${daysBeforeCheckIn} ngày đến ngày check-in.`;
    return timing;
};

/*
 * HỦY ĐƠN ĐẶT PHÒNG (/bookings/:id/cancel) - UC16
 * Luồng:
 *   1. CancelBookingPage tải đơn từ API (404 -> về lịch sử), xong thì hiện CancelBookingForm.
 *   2. Form hỏi backend số tiền phạt/hoàn (cancellation-quote). Chưa lấy được thì tạm tính ở trình duyệt
 *      theo cùng bảng mức phạt (utils/cancellationPolicy.js) để khách vẫn xem được.
 *   3. Khách chọn lý do (+ ghi chú nếu "Lý do khác") và tick đồng ý chính sách.
 *   4. Gửi yêu cầu hủy -> backend chuyển đơn CANCELLED, tính lại phạt/hoàn -> về lịch sử kèm thông báo.
 */
const CancelBookingPage = () => {
    const { id } = useParams();
    const user = useCurrentUser();
    const booking = useMyBooking(id, user.accountID);

    if (booking.notFound) {
        return <Navigate to="/bookinghistory" replace />;
    }
    if (booking.loading || booking.error) {
        return (
            <div className="cancel-page">
                <Navbar />
                <main className="cancel-container">
                    <p className="cancel-muted-note">
                        {booking.loading ? 'Đang tải thông tin đơn đặt phòng...' : booking.error}
                    </p>
                </main>
            </div>
        );
    }

    return <CancelBookingForm order={booking.order} accountId={user.accountID} />;
};

const CancelBookingForm = ({ order, accountId }) => {
    const navigate = useNavigate();
    const [reason, setReason] = useState('');
    const [note, setNote] = useState('');
    const [agreed, setAgreed] = useState(false);
    const [quote, setQuote] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');
    const [isConfirmOpen, setIsConfirmOpen] = useState(false); // hỏi lại khách trước khi hủy

    // (2) Hỏi backend số tiền phạt/hoàn chính xác; lỗi thì dùng số tạm tính (fallbackResult) bên dưới
    useEffect(() => {
        let active = true;
        fetchCancellationQuote(order.id, accountId)
            .then((data) => {
                if (active) setQuote(data);
            })
            .catch(() => {
                // Giữ tính toán cục bộ từ dữ liệu đơn nếu không lấy được báo giá xem trước
            });
        return () => { active = false; };
    }, [order.id, accountId]);

    if (!canCancelOrder(order)) {
        return <Navigate to={`/bookings/${order.id}`} replace />;
    }

    const orderCode = formatBookingCode(order);
    const { roomTotal, serviceTotal, tax } = getOrderCosts(order);
    // Có báo giá từ backend thì dùng, không có thì dùng kết quả tạm tính ở trình duyệt
    const fallbackResult = calculateCancellation(order);
    const daysBeforeCheckIn = quote ? quote.daysBeforeCheckIn : fallbackResult.daysBeforeCheckIn;
    const tier = (quote && cancellationTiers.find((item) => item.id === quote.tierId)) || fallbackResult.tier;
    const paymentState = quote ? quote.paymentState : fallbackResult.paymentState;
    const paidAmount = quote ? quote.paidAmount : fallbackResult.paidAmount;
    const penaltyAmount = quote ? quote.penaltyAmount : fallbackResult.penaltyAmount;
    const refundAmount = quote ? quote.refundAmount : fallbackResult.refundAmount;
    const penaltyPercent = quote ? quote.penaltyPercent : (paymentState !== 'UNPAID' ? tier.penaltyPercent : 0);
    const hasPayment = paymentState !== 'UNPAID';
    const result = { paymentState, daysBeforeCheckIn };

    const checkIn = getCheckInDate(order);
    const checkOut = getCheckOutDate(order);
    const now = new Date();
    const account = paymentState === 'PAID' && (quote?.payerBankName || order.invoice?.payerBankName)
        ? {
            bankName: quote?.payerBankName ?? order.invoice.payerBankName,
            accountLast4: quote?.payerAccountLast4 ?? order.invoice.payerAccountLast4,
            accountHolder: quote?.payerAccountHolder ?? order.invoice.payerAccountHolder,
        }
        : null;

    // (3) Lý do chưa hợp lệ thì khóa nút gửi và hiện câu nhắc
    let problem = '';
    if (!reason) {
        problem = 'Vui lòng chọn lý do hủy phòng.';
    } else if (reason === OTHER_REASON && !note.trim()) {
        problem = 'Vui lòng nhập thông tin bổ sung cho lý do hủy phòng.';
    } else if (!agreed) {
        problem = 'Vui lòng đồng ý với chính sách hủy phòng để tiếp tục.';
    }

    // (4) Bấm "Xác nhận hủy phòng": mở hộp hỏi lại, khách đồng ý mới gửi lên backend
    const handleSubmit = (event) => {
        event.preventDefault();
        if (problem || submitting) return;
        setSubmitError('');
        setIsConfirmOpen(true);
    };

    // (5) Gửi yêu cầu hủy lên backend
    const handleConfirmCancel = async () => {
        if (problem || submitting) return;
        setSubmitting(true);
        setSubmitError('');
        try {
            const response = await cancelBooking(order.id, {
                accountId,
                reason,
                note: note.trim() || null,
            });
            const refundNotice = response.refundAmount > 0
                ? ` Tiền hoàn trả (${formatPrice(response.refundAmount)}) sẽ được gửi lại khách hàng thông qua tài khoản ngân hàng đã thanh toán hóa đơn đặt phòng từ ${REFUND_PROCESSING_TIME}.`
                : '';
            navigate('/bookinghistory', {
                replace: true,
                state: { notice: `Hủy phòng thành công đơn ${orderCode}.${refundNotice}` },
            });
        } catch (err) {
            setSubmitError(getErrorMessage(err, 'Không thể hủy đơn đặt phòng, vui lòng thử lại.'));
            setSubmitting(false);
            setIsConfirmOpen(false); // lỗi hiện ở chân trang
        }
    };

    return (
        <div className="cancel-page">
            <Navbar />

            <main className="cancel-container">
                <nav className="cancel-breadcrumb" aria-label="Đường dẫn">
                    <Link to={`/bookings/${order.id}`}>Chi tiết đơn đặt phòng</Link>
                    <span aria-hidden="true">/</span>
                    <span className="cancel-breadcrumb-current">Hủy phòng</span>
                </nav>

                <header className="cancel-header">
                    <h1>Xác nhận hủy phòng</h1>
                    <p>Vui lòng kiểm tra mức phí, thông tin hoàn tiền và chính sách trước khi xác nhận hủy đơn đặt phòng.</p>
                </header>

                <section className="cancel-card cancel-order-card">
                    <div className="cancel-order-heading">
                        <h2>Đơn đặt phòng {orderCode}</h2>
                        <span>Hủy toàn bộ đơn đặt phòng</span>
                    </div>
                    <dl className="cancel-order-grid">
                        <div>
                            <dt>Phòng đã đặt · {countNights(checkIn, checkOut)} đêm</dt>
                            <dd>{order.rooms.map((room) => room.name).join(' · ')}</dd>
                        </div>
                        <div>
                            <dt>Nhận phòng (check-in)</dt>
                            <dd>14:00 · {formatDate(checkIn)}</dd>
                        </div>
                        <div>
                            <dt>Trả phòng (check-out)</dt>
                            <dd>12:00 · {formatDate(checkOut)}</dd>
                        </div>
                        <div>
                            <dt>Thời điểm hủy</dt>
                            <dd>
                                {now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })} · {now.toLocaleDateString('vi-VN')}
                            </dd>
                        </div>
                    </dl>
                </section>

                <form onSubmit={handleSubmit}>
                    <div className="cancel-main-grid">
                        <div className="cancel-left-column">
                            <section className="cancel-card">
                                <h2 className="cancel-card-title">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2" aria-hidden="true">
                                        <rect x="5" y="3" width="14" height="18" rx="2" />
                                        <line x1="9" y1="8" x2="15" y2="8" />
                                        <line x1="9" y1="12" x2="15" y2="12" />
                                        <line x1="9" y1="16" x2="12" y2="16" />
                                    </svg>
                                    Lý do hủy phòng
                                </h2>

                                <label className="cancel-label" htmlFor="cancel-reason">
                                    Lý do hủy phòng <span aria-hidden="true">*</span>
                                </label>
                                <select
                                    id="cancel-reason"
                                    className="cancel-input cancel-select"
                                    value={reason}
                                    required
                                    onChange={(e) => setReason(e.target.value)}
                                >
                                    <option value="" disabled>Chọn lý do hủy phòng</option>
                                    {cancelReasons.map((item) => (
                                        <option key={item} value={item}>{item}</option>
                                    ))}
                                </select>

                                <label className="cancel-label" htmlFor="cancel-note">
                                    Thông tin bổ sung{reason === OTHER_REASON && <span aria-hidden="true"> *</span>}
                                </label>
                                <textarea
                                    id="cancel-note"
                                    className="cancel-input cancel-textarea"
                                    rows="4"
                                    maxLength="500"
                                    placeholder="Nhập thêm thông tin để resort hỗ trợ bạn tốt hơn..."
                                    required={reason === OTHER_REASON}
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                />
                            </section>

                            <section className="cancel-card">
                                <div className="cancel-card-title-row">
                                    <h2 className="cancel-card-title">
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2" aria-hidden="true">
                                            <rect x="3" y="5" width="18" height="14" rx="2" />
                                            <line x1="3" y1="15" x2="21" y2="15" />
                                        </svg>
                                        Tài khoản đã thanh toán
                                    </h2>
                                    <LockIcon className="cancel-lock" />
                                </div>

                                {account ? (
                                    <>
                                        <dl className="cancel-account-box">
                                            <div>
                                                <dt>Ngân hàng / Ví</dt>
                                                <dd>{account.bankName}</dd>
                                            </div>
                                            <div>
                                                <dt>Số tài khoản</dt>
                                                <dd>•••• •••• {account.accountLast4}</dd>
                                            </div>
                                            <div>
                                                <dt>Chủ tài khoản</dt>
                                                <dd>{account.accountHolder}</dd>
                                            </div>
                                        </dl>
                                        <p className="cancel-muted-note">
                                            Thông tin minh họa, đã che để bảo mật. Tiền chỉ được hoàn về tài khoản đã thanh toán hóa đơn; không nhập tài khoản nhận mới.
                                        </p>
                                    </>
                                ) : (
                                    <p className="cancel-account-empty">{noAccountMessages[paymentState]}</p>
                                )}
                            </section>
                        </div>

                        <section className="cancel-card cancel-refund-card">
                            <div className="cancel-card-title-row">
                                <h2 className="cancel-card-title">Thông tin hoàn tiền</h2>
                                <LockIcon className="cancel-lock" />
                            </div>

                            <div className="cancel-tier-summary">
                                <strong>{hasPayment ? tier.summary : 'Đơn chưa thanh toán'}</strong>
                                <span>{getSummaryNote(result)}</span>
                            </div>

                            <dl className="cancel-cost-list">
                                <div><dt>Tiền phòng</dt><dd>{formatPrice(roomTotal)}</dd></div>
                                <div><dt>Dịch vụ bổ sung</dt><dd>{formatPrice(serviceTotal)}</dd></div>
                                <div><dt>Thuế &amp; phí</dt><dd>{formatPrice(tax)}</dd></div>
                                <div>
                                    <dt>Voucher đã áp dụng</dt>
                                    <dd className="cancel-gold">
                                        {order.discountAmount > 0 && '-'}{formatPrice(order.discountAmount)}
                                    </dd>
                                </div>
                            </dl>

                            <dl className="cancel-cost-list cancel-cost-total">
                                <div><dt>Tổng giá trị đơn</dt><dd>{formatPrice(order.total)}</dd></div>
                                <div>
                                    <dt>Đã thanh toán</dt>
                                    <dd>{formatPrice(paidAmount)}</dd>
                                </div>
                                <div>
                                    <dt>Phí hủy phòng ({penaltyPercent}%)</dt>
                                    <dd>{formatPrice(penaltyAmount)}</dd>
                                </div>
                            </dl>

                            <div className="cancel-refund-amount">
                                <span>Số tiền được hoàn lại</span>
                                <strong>{formatPrice(refundAmount)}</strong>
                                <small>Hệ thống tự tính, không chỉnh sửa.</small>
                            </div>

                            <div className="cancel-refund-time">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2" aria-hidden="true">
                                    <circle cx="12" cy="13" r="8" />
                                    <polyline points="12 9 12 13 15 15" />
                                    <line x1="4" y1="4" x2="7" y2="2" />
                                    <line x1="20" y1="4" x2="17" y2="2" />
                                </svg>
                                {refundAmount > 0 ? (
                                    <div>
                                        <strong>Hoàn tiền trong {REFUND_PROCESSING_TIME}</strong>
                                        <span>Sau khi hủy phòng, hệ thống ghi nhận để bộ phận kế toán tiến hành hoàn tiền về tài khoản đã thanh toán.</span>
                                    </div>
                                ) : (
                                    <div>
                                        <strong>Không có khoản hoàn tiền</strong>
                                        <span>Hệ thống sẽ ghi nhận đơn ở trạng thái "Đã hủy" sau khi bạn xác nhận.</span>
                                    </div>
                                )}
                            </div>
                        </section>
                    </div>

                    <section className="cancel-card cancel-policy-card">
                        <div className="cancel-policy-header">
                            <h2 className="cancel-card-title">Chính sách hủy phòng</h2>
                            <span>Mức đang áp dụng cho đơn này được đánh dấu bên dưới</span>
                        </div>

                        <div className="cancel-policy-grid">
                            {cancellationTiers.map((item) => (
                                <article
                                    key={item.id}
                                    className={`cancel-policy-item${item.id === tier.id ? ' active' : ''}`}
                                >
                                    <h3>{item.title}</h3>
                                    <strong>{item.outcome}</strong>
                                    <p>{item.description}</p>
                                </article>
                            ))}
                        </div>

                        <p className="cancel-muted-note">
                            Tiền hoàn trả được gửi lại khách hàng qua tài khoản ngân hàng đã thanh toán hóa đơn đặt phòng trong {REFUND_PROCESSING_TIME}. Mức phạt bằng 1 đêm lưu trú đầu tiên chỉ áp dụng khi có quy định tương ứng của ban quản lý, không áp dụng mặc định cho mọi đơn.
                        </p>
                    </section>

                    <label className="cancel-agree">
                        <input
                            type="checkbox"
                            checked={agreed}
                            onChange={(e) => setAgreed(e.target.checked)}
                        />
                        <span>
                            <strong>Tôi đã đọc và đồng ý với chính sách hủy phòng, mức phí và số tiền hoàn lại hiển thị ở trên.</strong>
                            <small>Sau khi xác nhận, đơn đặt phòng sẽ chuyển sang trạng thái "Đã hủy" và không thể khôi phục.</small>
                        </span>
                    </label>

                    <div className="cancel-footer">
                        <p role="status">{submitError || problem || 'Vui lòng kiểm tra kỹ trước khi hủy toàn bộ đơn đặt phòng.'}</p>
                        <div className="cancel-footer-actions">
                            <button
                                type="button"
                                className="cancel-btn-back"
                                onClick={() => navigate(`/bookings/${order.id}`)}
                                disabled={submitting}
                            >
                                Không hủy, quay lại
                            </button>
                            <button type="submit" className="cancel-btn-confirm" disabled={Boolean(problem) || submitting}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                    <circle cx="12" cy="12" r="9" />
                                    <line x1="5.7" y1="5.7" x2="18.3" y2="18.3" />
                                </svg>
                                {submitting ? 'Đang xử lý...' : 'Xác nhận hủy phòng'}
                            </button>
                        </div>
                    </div>
                </form>
            </main>

            <ConfirmDialog
                open={isConfirmOpen}
                tone="danger"
                title={`Bạn có muốn hủy đơn ${orderCode} không?`}
                message={'Đơn sẽ chuyển sang trạng thái "Đã hủy" và không thể khôi phục.'}
                details={[
                    ['Thời gian lưu trú', `${formatDate(checkIn)} – ${formatDate(checkOut)}`],
                    ...(hasPayment ? [[`Phí hủy phòng (${penaltyPercent}%)`, formatPrice(penaltyAmount)]] : []),
                    ['Số tiền được hoàn lại', formatPrice(refundAmount)],
                ]}
                note={refundAmount > 0 ? `Tiền hoàn được gửi về tài khoản đã thanh toán trong ${REFUND_PROCESSING_TIME}.` : undefined}
                confirmLabel="Đồng ý hủy đơn"
                cancelLabel="Không hủy"
                busyLabel="Đang hủy đơn..."
                busy={submitting}
                onConfirm={handleConfirmCancel}
                onClose={() => setIsConfirmOpen(false)}
            />
        </div>
    );
};

export default CancelBookingPage;
