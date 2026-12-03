import React, { useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import OrderRoomSection from '../components/OrderRoomSection';
import OrderContactSection from '../components/OrderContactSection';
import OrderCostSection from '../components/OrderCostSection';
import OrderActionFooter from '../components/OrderActionFooter';
import ReviewFormModal from '../components/review/ReviewFormModal';
import RepayBookingModal from '../components/RepayBookingModal';
import { useCurrentUser } from '../utils/authStore';
import { canCancelOrder } from '../utils/cancellationPolicy';
import { checkEditEligibility } from '../utils/editBookingPolicy';
import { useMyBooking } from '../hooks/useMyBookings';
import { getFeeTypeLabel } from '../../shared/feeTypes';
import { formatPrice } from '../utils/format';
import {
    bookingStatusLabels,
    formatBookingCode,
    getOrderCosts,
    invoiceStatusLabels,
    invoiceTypeLabels,
    paymentMethodLabels,
    refundStatusLabels,
} from '../utils/bookingFormat';
import '../styles/BookingDetailPage.css';

const serviceColumns = ['Dịch vụ', 'Số lượng', 'Đơn giá', 'Thành tiền'];
const feeColumns = ['Loại phí', 'Ghi chú', 'Số tiền'];
const summaryColumns = ['Khoản mục', 'Số tiền'];
const invoiceColumns = ['Hóa đơn', 'Phương thức', 'Thuế', 'Số tiền', 'Trạng thái', 'Ngày tạo'];
const cancellationColumns = ['Nội dung', 'Thông tin'];

/*
 * CHI TIẾT ĐƠN ĐẶT PHÒNG (/bookings/:id) - UC19, UC20
 * Luồng:
 *   1. Tải đơn từ API; đơn không thuộc tài khoản -> backend trả 404 -> về lịch sử (BM-06).
 *   2. Tính tiền phòng / dịch vụ / thuế từ dữ liệu backend (getOrderCosts).
 *   3. Hiện: phòng (kèm nút đánh giá khi đã trả phòng), dịch vụ, phụ thu, tổng tiền, các hóa đơn, thông tin hủy.
 *   4. Nút cuối trang: "Cập nhật đơn" (nếu đạt QTE-01, QTE-02) và "Hủy đơn" (nếu canCancelOrder).
 *   5. Đánh giá phòng: mở ReviewFormModal; lưu xong thì reload() để hiện số sao mới.
 *   6. Đơn hết hạn: nút "Thanh toán lại" mở RepayBookingModal (UC18); xác nhận xong sang trang thanh toán.
 *      Trang thanh toán của đơn hết hạn dẫn về đây kèm state.openRepay để mở sẵn hộp thoại.
 */
const BookingDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const user = useCurrentUser();
    // Phòng đang mở hộp thoại đánh giá (null = đóng)
    const [reviewRoom, setReviewRoom] = useState(null);
    const [repayOpen, setRepayOpen] = useState(Boolean(location.state?.openRepay));

    // Đơn lấy từ database (API #9); đơn không thuộc tài khoản thì backend trả 404
    const { order, loading, error, notFound, reload } = useMyBooking(id, user.accountID);

    if (notFound) {
        return <Navigate to="/bookinghistory" replace />;
    }
    if (loading || error) {
        return (
            <div className="booking-detail-page">
                <Navbar />
                <main className="booking-detail-container">
                    <p className="booking-detail-subtitle">{loading ? 'Đang tải đơn đặt phòng...' : error}</p>
                </main>
            </div>
        );
    }

    const orderCode = formatBookingCode(order);
    const { roomTotal, serviceTotal, tax } = getOrderCosts(order);
    const { cancellation } = order;
    const feeTotal = order.fees.reduce((sum, fee) => sum + fee.amountOfFee, 0);

    // Phòng chưa đánh giá thì viết mới (UC24); đã đánh giá thì sửa (UC26)
    const handleOpenReview = (room) => setReviewRoom(room);

    return (
        <div className="booking-detail-page">
            <Navbar />

            <main className="booking-detail-container">
                {/* Tiêu đề trang */}
                <header className="booking-detail-header">
                    <h1 className="booking-detail-title">
                        Chi tiết đơn đặt phòng {orderCode}
                    </h1>
                    <p className="booking-detail-subtitle">
                        {bookingStatusLabels[order.status]} · {order.amountOfPeople} khách · Đặt ngày {new Date(order.createdAt).toLocaleDateString('vi-VN')}
                    </p>
                </header>

                {/* Thông tin người đặt tại thời điểm đặt đơn */}
                <OrderContactSection order={order} />

                {/* 1. Các loại phòng */}
                <OrderRoomSection
                    rooms={order.rooms}
                    canReview={order.status === 'CHECKED_OUT'}
                    onOpenReview={handleOpenReview}
                />

                {/* 2. Chi tiết dịch vụ */}
                <OrderCostSection
                    title="Chi tiết dịch vụ"
                    searchPlaceholder="Tìm kiếm dịch vụ..."
                    columns={serviceColumns}
                    emptyMessage="Đơn này không có dịch vụ bổ sung."
                    rows={order.services.map((srv) => [
                        srv.serviceName,
                        srv.quantity,
                        formatPrice(srv.unitPrice),
                        formatPrice(srv.cost),
                    ])}
                />

                {/* 3. Chi tiết phát sinh */}
                <OrderCostSection
                    title="Chi tiết phát sinh"
                    searchPlaceholder="Tìm kiếm chi phí phát sinh..."
                    columns={feeColumns}
                    emptyMessage="Đơn này chưa có chi phí phát sinh."
                    rows={order.fees.map((fee) => [
                        getFeeTypeLabel(fee.typeName),
                        fee.note,
                        formatPrice(fee.amountOfFee),
                    ])}
                />

                {(order.invoices?.length > 0 || order.invoice) && (
                    <OrderCostSection
                        title="Thông tin hóa đơn"
                        showSearch={false}
                        columns={invoiceColumns}
                        rows={(order.invoices?.length > 0 ? order.invoices : [order.invoice]).map((invoice) => [
                            invoiceTypeLabels[invoice.invoiceType] ?? invoice.invoiceType,
                            // Phương thức chỉ có khi đã thu tiền (VNPay / tại quầy)
                            invoice.paymentMethod
                                ? paymentMethodLabels[invoice.paymentMethod] ?? invoice.paymentMethod
                                : invoice.status === 'PAID' ? 'Tại quầy' : 'Chưa thanh toán',
                            `${invoice.taxPercent ?? 0}%`,
                            formatPrice(invoice.amount),
                            invoiceStatusLabels[invoice.status] ?? invoice.status,
                            new Date(invoice.createAt).toLocaleDateString('vi-VN'),
                        ])}
                    />
                )}

                {/* Chi tiết từng hóa đơn phụ thu: các khoản phí nằm trong hóa đơn (phụ thu không tính thuế) */}
                {(order.invoices ?? [])
                    .filter((invoice) => invoice.invoiceType === 'EXTRA_FEE')
                    .map((invoice) => {
                        const feesOfInvoice = order.fees.filter((fee) => fee.invoiceId === invoice.id);
                        return (
                            <OrderCostSection
                                key={invoice.id}
                                title={`Chi tiết hóa đơn phụ thu #${invoice.id} · ${invoiceStatusLabels[invoice.status] ?? invoice.status}`}
                                showSearch={false}
                                columns={feeColumns}
                                emptyMessage="Hóa đơn này chưa có khoản phí nào."
                                rows={[
                                    ...feesOfInvoice.map((fee) => [
                                        getFeeTypeLabel(fee.typeName),
                                        fee.note,
                                        formatPrice(fee.amountOfFee),
                                    ]),
                                    ['Tổng hóa đơn phụ thu', `Thuế ${invoice.taxPercent ?? 0}%`, formatPrice(invoice.amount)],
                                ]}
                            />
                        );
                    })}

                {order.fees.some((fee) => !fee.invoiceId) && (
                    <OrderCostSection
                        title="Phụ thu chưa lập hóa đơn (thanh toán khi trả phòng)"
                        showSearch={false}
                        columns={feeColumns}
                        rows={order.fees
                            .filter((fee) => !fee.invoiceId)
                            .map((fee) => [getFeeTypeLabel(fee.typeName), fee.note, formatPrice(fee.amountOfFee)])}
                    />
                )}

                {cancellation && order.status === 'REJECTED' && (() => {
                    const rejectReason = (cancellation.reason || '')
                        .replace(/^Quản lý từ chối:\s*/i, '')
                        .trim() || cancellation.note || '—';
                    const extraNote = cancellation.note && cancellation.note.trim() !== rejectReason
                        ? cancellation.note.trim()
                        : '';
                    return (
                        <OrderCostSection
                            title="Thông tin từ chối đơn"
                            showSearch={false}
                            columns={cancellationColumns}
                            rows={[
                                ['Thời điểm từ chối', new Date(cancellation.cancelledAt).toLocaleString('vi-VN')],
                                ['Lý do từ chối', rejectReason],
                                ...(extraNote ? [['Thông tin bổ sung', extraNote]] : []),
                                ...(Number(cancellation.refundAmount || 0) > 0
                                    ? [
                                        ['Số tiền hoàn lại', formatPrice(cancellation.refundAmount)],
                                        ['Trạng thái hoàn tiền', refundStatusLabels[cancellation.refundStatus] ?? cancellation.refundStatus],
                                    ]
                                    : []),
                            ]}
                        />
                    );
                })()}

                {cancellation && order.status !== 'REJECTED' && (
                    <OrderCostSection
                        title="Thông tin hủy phòng"
                        showSearch={false}
                        columns={cancellationColumns}
                        rows={[
                            ['Thời điểm hủy', new Date(cancellation.cancelledAt).toLocaleString('vi-VN')],
                            ['Lý do hủy', cancellation.reason],
                            ...(cancellation.note ? [['Thông tin bổ sung', cancellation.note]] : []),
                            [`Phí hủy phòng (${cancellation.penaltyPercent}%)`, formatPrice(cancellation.penaltyAmount)],
                            ['Số tiền hoàn lại', formatPrice(cancellation.refundAmount)],
                            ['Trạng thái hoàn tiền', refundStatusLabels[cancellation.refundStatus] ?? cancellation.refundStatus],
                        ]}
                    />
                )}

                {/* Tổng kết hóa đơn: đặt cuối cùng, sau mọi chi tiết */}
                <OrderCostSection
                    title="Tổng kết hóa đơn"
                    showSearch={false}
                    columns={summaryColumns}
                    rows={[
                        ['Tiền phòng', formatPrice(roomTotal)],
                        ['Dịch vụ', formatPrice(serviceTotal)],
                        [`Giảm giá${order.voucherCode ? ` (${order.voucherCode})` : ''}`, order.discountAmount > 0 ? `-${formatPrice(order.discountAmount)}` : formatPrice(0)],
                        [`Thuế (${order.invoice?.taxPercent ?? 0}%)`, formatPrice(tax)],
                        ...(feeTotal > 0 ? [['Phụ thu phát sinh (không tính thuế)', formatPrice(feeTotal)]] : []),
                        ['Tổng thanh toán', formatPrice(order.total)],
                        ...(order.paidAmount != null ? [['Đã thanh toán', formatPrice(order.paidAmount)]] : []),
                    ]}
                />

                {/* Cụm nút hành động dưới cùng */}
                <OrderActionFooter
                    canPay={order.status === 'PENDING'}
                    canRepay={order.status === 'EXPIRED'}
                    // UC13: chỉ hiện nút khi đơn còn được sửa (trạng thái, trước 72 giờ, chưa sửa lần nào)
                    canEdit={checkEditEligibility(order).eligible}
                    canCancel={canCancelOrder(order)}
                    cancelDisabledReason={
                        !['PENDING', 'CONFIRMED'].includes(order.status)
                            ? 'Chỉ có thể hủy đơn ở trạng thái Chờ thanh toán hoặc Đã xác nhận.'
                            : 'Đơn đã quá ngày check-in nên không thể tự hủy.'
                    }
                    onPay={() => navigate(`/payment/${order.id}`)}
                    onRepay={() => setRepayOpen(true)}
                    onEditOrder={() => navigate(`/bookings/${order.id}/edit`)}
                    onCancelOrder={() => navigate(`/bookings/${order.id}/cancel`)}
                />
            </main>

            {/* UC18: thanh toán lại đơn hết hạn */}
            {repayOpen && order.status === 'EXPIRED' && (
                <RepayBookingModal
                    order={order}
                    accountId={user.accountID}
                    onClose={() => setRepayOpen(false)}
                    onDone={(bookingId) => navigate(`/payment/${bookingId}`)}
                />
            )}

            {/* Hộp thoại viết / sửa đánh giá của một phòng */}
            {reviewRoom && (
                <ReviewFormModal
                    accountId={user.accountID}
                    target={{ bookingDetailId: reviewRoom.detailId, roomLabel: `${reviewRoom.id} · ${reviewRoom.name}`, bookingCode: orderCode }}
                    review={reviewRoom.reviewId ? { id: reviewRoom.reviewId, rating: reviewRoom.rating, comment: reviewRoom.reviewComment ?? '' } : null}
                    onClose={() => setReviewRoom(null)}
                    onSaved={reload}
                />
            )}
        </div>
    );
};

export default BookingDetailPage;
