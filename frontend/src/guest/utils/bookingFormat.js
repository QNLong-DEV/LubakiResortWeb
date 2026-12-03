/*
 * NHÃN VÀ ĐỊNH DẠNG CHO ĐƠN ĐẶT PHÒNG (dùng chung cho lịch sử, chi tiết, thanh toán, sửa, hủy đơn).
 * Khóa của các object là giá trị enum backend trả về, giá trị là chữ hiện cho khách.
 * Hiển thị: bookingStatusLabels[order.status] ?? order.status (không có nhãn thì hiện nguyên giá trị).
 */

// Trạng thái đơn: đủ 7 giá trị của enum BookingStatus (QTF-01)
export const bookingStatusLabels = {
    PENDING: 'Đang chờ xác nhận',
    CONFIRMED: 'Đã xác nhận',
    CHECKED_IN: 'Đang lưu trú',
    CHECKED_OUT: 'Đã hoàn tất',
    CANCELLED: 'Đã hủy',
    REJECTED: 'Bị từ chối',
    EXPIRED: 'Hết hạn giữ phòng',
};

// Class CSS của badge trạng thái trong bảng lịch sử (màu sắc định nghĩa ở HistoryTable.css)
export const bookingStatusBadgeClasses = {
    PENDING: 'pending',
    CONFIRMED: 'confirmed',
    CHECKED_IN: 'staying',
    CHECKED_OUT: 'completed',
    CANCELLED: 'cancelled',
    REJECTED: 'cancelled',
    EXPIRED: 'expired',
};

// Hóa đơn: phương thức, trạng thái, loại (enum PaymentMethod, InvoiceStatus, InvoiceType)
export const paymentMethodLabels = {
    VNPAY: 'VNPay',
    CASH: 'Tiền mặt',
    BANK_TRANSFER: 'Chuyển khoản ngân hàng',
    MOCK_CARD: 'Thẻ (mô phỏng)',
    MOCK_MOMO: 'MoMo (mô phỏng)',
};

export const invoiceStatusLabels = {
    UNPAID: 'Chờ thanh toán',
    PAID: 'Đã thanh toán',
    EXPIRED: 'Quá hạn thanh toán',
    REFUNDED: 'Đã hoàn tiền',
    CANCELLED: 'Đã hủy theo đơn',
};

export const invoiceTypeLabels = {
    BOOKING: 'Đặt phòng',
    EXTRA_FEE: 'Phụ thu',
    ADJUSTMENT: 'Chênh lệch cập nhật đơn',
};

// Trạng thái hoàn tiền khi hủy đơn (enum RefundStatus)
export const refundStatusLabels = {
    PENDING: 'Chờ kế toán hoàn tiền',
    AWAITING_VERIFICATION: 'Chờ đối soát giao dịch',
    NOT_REQUIRED: 'Không có khoản hoàn',
    REFUNDED: 'Đã hoàn tiền',
};

// Mã đơn hiển thị: hiện dùng luôn bookingID trong database, ví dụ "#16"
export const formatBookingCode = (order) => `#${order.id}`;

// Mã khách gõ vào ô tìm kiếm ("16", "#16", " #16 ") -> "16" để so khớp với order.id
export const parseBookingCode = (code) => String(code ?? '').trim().replace(/^#/, '');

/*
 * Tách tiền của đơn thành: tiền phòng, tiền dịch vụ, thuế.
 * Thuế ưu tiên lấy từ backend (taxAmount). Đơn cũ không có taxAmount thì suy ra:
 *   thuế = tổng - phụ thu - (phòng + dịch vụ - giảm giá)
 */
export const getOrderCosts = (order) => {
    const roomTotal = order.rooms.reduce((sum, room) => sum + room.cost, 0);
    const serviceTotal = order.services.reduce((sum, srv) => sum + srv.cost, 0);
    const feeTotal = (order.fees ?? []).reduce((sum, fee) => sum + fee.amountOfFee, 0);
    const tax = order.taxAmount ?? order.total - feeTotal - (roomTotal + serviceTotal - order.discountAmount);
    return { roomTotal, serviceTotal, tax };
};

// Đơn PENDING đã quá hạn giữ phòng (15 phút) chưa? BookingExpiryJob ở backend chạy mỗi 60 giây nên đơn có thể chuyển EXPIRED trễ,
// nên trang thanh toán tự so với holdExpiresAt để báo khách và ẩn nút thanh toán VNPay
export const isHoldExpired = (order, now = Date.now()) =>
    order.status === 'PENDING'
    && Boolean(order.holdExpiresAt)
    && now >= new Date(order.holdExpiresAt).getTime();
