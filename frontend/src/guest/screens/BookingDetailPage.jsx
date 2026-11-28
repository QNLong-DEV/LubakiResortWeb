import React, { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import OrderRoomSection from '../components/OrderRoomSection';
import OrderCostSection from '../components/OrderCostSection';
import OrderActionFooter from '../components/OrderActionFooter';
import OrderActionModal from '../components/OrderActionModal';
import { formatPrice } from '../data/services';
import { useCurrentUser } from '../utils/authStore';
import { canCancelOrder } from '../utils/cancellationPolicy';
import { checkEditEligibility } from '../utils/editBookingPolicy';
import { bookingStatusLabels, formatBookingCode, getOrderCosts } from '../utils/orderStore';
import { useMyBooking } from '../hooks/useMyBookings';
import { getFeeTypeLabel } from '../../shared/feeTypes';
import '../styles/BookingDetailPage.css';


const paymentMethodLabels = {
    CASH: 'Tiền mặt',
    BANK_TRANSFER: 'Chuyển khoản ngân hàng',
    MOCK_CARD: 'Thẻ (mô phỏng)',
    MOCK_MOMO: 'MoMo (mô phỏng)',
};

const invoiceStatusLabels = {
    UNPAID: 'Chờ thanh toán',
    PAID: 'Đã thanh toán',
    EXPIRED: 'Quá hạn thanh toán',
    REFUNDED: 'Đã hoàn tiền',
};

const invoiceTypeLabels = {
    BOOKING: 'Đặt phòng',
    EXTRA_FEE: 'Phụ thu',
    ADJUSTMENT: 'Chênh lệch cập nhật đơn',
};

const serviceColumns = ['Dịch vụ', 'Số lượng', 'Đơn giá', 'Thành tiền'];
const feeColumns = ['Loại phí', 'Ghi chú', 'Số tiền'];
const summaryColumns = ['Khoản mục', 'Số tiền'];
const invoiceColumns = ['Hóa đơn', 'Phương thức', 'Thuế', 'Số tiền', 'Trạng thái', 'Ngày tạo'];
const cancellationColumns = ['Nội dung', 'Thông tin'];

const refundStatusLabels = {
    PENDING: 'Chờ kế toán hoàn tiền',
    AWAITING_VERIFICATION: 'Chờ đối soát giao dịch',
    NOT_REQUIRED: 'Không có khoản hoàn',
    REFUNDED: 'Đã hoàn tiền',
};

const BookingDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const user = useCurrentUser();
    const [activeModal, setActiveModal] = useState(null); // 'review' | null
    const [selectedRoom, setSelectedRoom] = useState(null);

    // Đơn lấy từ database (API #9); đơn không thuộc tài khoản thì backend trả 404
    const { order, loading, error, notFound } = useMyBooking(id, user.accountID);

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

    const handleOpenReview = (room) => {
        setSelectedRoom(room);
        setActiveModal('review');
    };

    const handleCloseModal = () => {
        setActiveModal(null);
        setSelectedRoom(null);
    };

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

                {/* 4. Tổng kết hóa đơn */}
                <OrderCostSection
                    title="Tổng kết hóa đơn"
                    showSearch={false}
                    columns={summaryColumns}
                    rows={[
                        ['Tiền phòng', formatPrice(roomTotal)],
                        ['Dịch vụ', formatPrice(serviceTotal)],
                        [`Giảm giá${order.voucherCode ? ` (${order.voucherCode})` : ''}`, `-${formatPrice(order.discountAmount)}`],
                        [`Thuế (${order.invoice?.taxPercent ?? 0}%)`, formatPrice(tax)],
                        ...(feeTotal > 0 ? [['Phụ thu phát sinh (không tính thuế)', formatPrice(feeTotal)]] : []),
                        ['Tổng thanh toán', formatPrice(order.total)],
                        ...(order.paidAmount != null ? [['Đã thanh toán', formatPrice(order.paidAmount)]] : []),
                    ]}
                />

                {(order.invoices?.length > 0 || order.invoice) && (
                    <OrderCostSection
                        title="Thông tin hóa đơn"
                        showSearch={false}
                        columns={invoiceColumns}
                        rows={(order.invoices?.length > 0 ? order.invoices : [order.invoice]).map((invoice) => [
                            invoiceTypeLabels[invoice.invoiceType] ?? invoice.invoiceType,
                            paymentMethodLabels[invoice.paymentMethod] ?? invoice.paymentMethod ?? '—',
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

                {cancellation && (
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

                {/* Cụm nút hành động dưới cùng */}
                <OrderActionFooter
                    canPay={order.status === 'PENDING' && !order.paymentReported}
                    // UC13: chỉ hiện nút khi đơn còn được sửa (trạng thái, trước 72 giờ, chưa sửa lần nào)
                    canEdit={checkEditEligibility(order).eligible}
                    canCancel={canCancelOrder(order)}
                    cancelDisabledReason={
                        !['PENDING', 'CONFIRMED'].includes(order.status)
                            ? 'Chỉ có thể hủy đơn ở trạng thái Chờ thanh toán hoặc Đã xác nhận.'
                            : 'Đơn đã quá ngày check-in nên không thể tự hủy.'
                    }
                    onPay={() => navigate(`/payment/${order.id}`)}
                    onEditOrder={() => navigate(`/bookings/${order.id}/edit`)}
                    onCancelOrder={() => navigate(`/bookings/${order.id}/cancel`)}
                />
            </main>

            {/* Popup tương tác khi bấm nút */}
            <OrderActionModal
                modalType={activeModal}
                room={selectedRoom}
                orderCode={orderCode}
                onClose={handleCloseModal}
            />
        </div>
    );
};

export default BookingDetailPage;
