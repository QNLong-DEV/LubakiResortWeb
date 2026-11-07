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
import { bookingStatusLabels, formatBookingCode, getOrder, getOrderCosts } from '../utils/orderStore';
import { useAccountCancellations } from '../utils/useAccountCancellations';
import '../styles/BookingDetailPage.css';

const feeTypeLabels = {
    DAMAGE: 'Hư hỏng vật dụng',
    MINIBAR: 'Minibar',
    LATE_CHECKOUT: 'Trả phòng muộn',
    OTHER: 'Khác',
};

const paymentMethodLabels = {
    BANK_TRANSFER: 'Chuyển khoản ngân hàng',
    MOCK_CARD: 'Thẻ (mô phỏng)',
    MOCK_MOMO: 'MoMo (mô phỏng)',
};

const invoiceStatusLabels = {
    PENDING: 'Chờ thanh toán',
    PAID: 'Đã thanh toán',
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
};

const BookingDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const user = useCurrentUser();
    useAccountCancellations(user.accountID);
    const [activeModal, setActiveModal] = useState(null); // 'review' | 'edit' | null
    const [selectedRoom, setSelectedRoom] = useState(null);

    const order = getOrder(id);

    if (!order || order.accountId !== user.accountID) {
        return <Navigate to="/bookinghistory" replace />;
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
                        feeTypeLabels[fee.typeName] ?? fee.typeName,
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
                        ['Tổng thanh toán', formatPrice(order.total)],
                        ...(feeTotal > 0 ? [['Chi phí phát sinh (thanh toán riêng)', formatPrice(feeTotal)]] : []),
                    ]}
                />

                {order.invoice && (
                    <OrderCostSection
                        title="Thông tin hóa đơn"
                        showSearch={false}
                        columns={invoiceColumns}
                        rows={[[
                            order.invoice.invoiceType === 'BOOKING' ? 'Đặt phòng' : order.invoice.invoiceType,
                            paymentMethodLabels[order.invoice.paymentMethod] ?? order.invoice.paymentMethod,
                            `${order.invoice.taxPercent}%`,
                            formatPrice(order.invoice.amount),
                            invoiceStatusLabels[order.invoice.status] ?? order.invoice.status,
                            new Date(order.invoice.createAt).toLocaleDateString('vi-VN'),
                        ]]}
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
                            ['Trạng thái hoàn tiền', refundStatusLabels[cancellation.refundStatus]],
                        ]}
                    />
                )}

                {/* Cụm nút hành động dưới cùng */}
                <OrderActionFooter
                    canPay={order.status === 'PENDING' && !order.paymentReported}
                    canCancel={canCancelOrder(order)}
                    onPay={() => navigate(`/payment/${order.id}`)}
                    onEditOrder={() => setActiveModal('edit')}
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
