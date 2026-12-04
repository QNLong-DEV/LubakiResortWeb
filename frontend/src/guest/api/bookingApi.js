import { api } from './client';
import { normalizePhone } from '../utils/validators';

// Dữ liệu gửi lên API tạo đơn: chỉ gửi mã phòng, ngày, mã dịch vụ, số lượng và mã voucher.
// Giá tiền do backend lấy từ database, không gửi từ trình duyệt.
export const toCreateBookingPayload = ({ accountId, contact, amountOfPeople, rooms, services, voucherCode }) => ({
    accountId,
    nameOfCustomer: contact.fullName,
    phoneOfCustomer: normalizePhone(contact.phone) || null,
    emailOfCustomer: contact.email,
    amountOfPeople: parseInt(amountOfPeople, 10),
    rooms: rooms.map((room) => ({
        roomId: room.roomId,
        checkInDate: room.checkIn,
        checkOutDate: room.checkOut,
    })),
    services: services.map((service) => ({
        serviceId: service.serviceId,
        quantity: parseInt(service.quantity, 10) || 0,
    })),
    voucherCode: voucherCode || null,
});

// Dữ liệu gửi lên API báo giá: phòng, dịch vụ, mã voucher và tài khoản (để kiểm tra mỗi mã chỉ dùng một lần)
export const toQuotePayload = ({ accountId, rooms, services, voucherCode }) => ({
    rooms: rooms.map((room) => ({
        roomId: room.roomId,
        checkInDate: room.checkIn,
        checkOutDate: room.checkOut,
    })),
    services: services.map((service) => ({
        serviceId: service.serviceId,
        quantity: parseInt(service.quantity, 10) || 0,
    })),
    voucherCode: voucherCode || null,
    accountId: accountId ?? null,
});

// API báo giá: backend tính tiền từ database và kiểm tra voucher (voucherError khác null là mã không dùng được)
export const quoteBooking = async (payload) => {
    const { data } = await api.post('/bookings/quote', payload);
    return {
        ...data,
        subtotal: Number(data.subtotal),
        discountAmount: Number(data.discountAmount),
        taxAmount: Number(data.taxAmount),
        total: Number(data.total),
    };
};

// API #5: tạo đơn PENDING + hóa đơn BOOKING (UNPAID). Trả về CreateBookingResponse
export const createBooking = async (payload) => {
    const { data } = await api.post('/bookings', payload);
    return data;
};

// Đổi các khoản tiền (BigDecimal trong JSON) sang số để cộng trừ và định dạng
const toNumber = (value) => (value == null ? value : Number(value));

export const toOrderView = (order) => ({
    ...order,
    discountAmount: toNumber(order.discountAmount),
    totalOfBooking: toNumber(order.totalOfBooking),
    taxAmount: toNumber(order.taxAmount),
    total: toNumber(order.total),
    paidAmount: toNumber(order.paidAmount),
    rooms: order.rooms.map((room) => ({
        ...room,
        pricePerNight: toNumber(room.pricePerNight),
        cost: toNumber(room.cost),
    })),
    services: order.services.map((srv) => ({ ...srv, unitPrice: toNumber(srv.unitPrice), cost: toNumber(srv.cost) })),
    fees: order.fees.map((fee) => ({ ...fee, amountOfFee: toNumber(fee.amountOfFee) })),
    invoice: order.invoice && { ...order.invoice, amount: toNumber(order.invoice.amount), taxPercent: toNumber(order.invoice.taxPercent) },
    invoices: order.invoices.map((inv) => ({ ...inv, amount: toNumber(inv.amount), taxPercent: toNumber(inv.taxPercent) })),
    cancellation: order.cancellation && {
        ...order.cancellation,
        penaltyPercent: toNumber(order.cancellation.penaltyPercent),
        penaltyAmount: toNumber(order.cancellation.penaltyAmount),
        paidAmount: toNumber(order.cancellation.paidAmount),
        refundAmount: toNumber(order.cancellation.refundAmount),
    },
});

// API #8: lịch sử đặt phòng của tài khoản (mới nhất trước)
export const fetchMyBookings = async (accountId) => {
    const { data } = await api.get('/bookings', { params: { accountId } });
    return data.map(toOrderView);
};

// API #9: chi tiết một đơn của tài khoản (đơn của người khác trả 404)
export const fetchMyBooking = async (bookingId, accountId) => {
    const { data } = await api.get(`/bookings/${bookingId}`, { params: { accountId } });
    return toOrderView(data);
};

// ---------- UC13: cập nhật đơn đặt phòng ----------

// Dữ liệu gửi lên khi sửa đơn: mỗi phòng có ngày nhận / trả riêng (room.checkIn, room.checkOut).
// Không gửi voucher (đơn giữ voucher cũ)
export const toUpdateBookingPayload = ({ accountId, contact, amountOfPeople, rooms, services }) => ({
    accountId,
    nameOfCustomer: contact.fullName.trim(),
    phoneOfCustomer: normalizePhone(contact.phone) || null,
    emailOfCustomer: contact.email.trim() || null,
    amountOfPeople: parseInt(amountOfPeople, 10) || 0,
    rooms: rooms.map((room) => ({
        roomId: room.roomId,
        checkInDate: room.checkIn,
        checkOutDate: room.checkOut,
    })),
    services: services
        .filter((service) => (parseInt(service.quantity, 10) || 0) > 0)
        .map((service) => ({ serviceId: service.serviceId, quantity: parseInt(service.quantity, 10) })),
});

// Kết quả sửa đơn từ backend (BookingModificationResponse): đổi các khoản tiền sang số
const toModificationView = (data) => ({
    ...data,
    oldTotal: Number(data.oldTotal),
    newTotal: Number(data.newTotal),
    difference: Number(data.difference),
    quote: {
        ...data.quote,
        roomTotal: Number(data.quote.roomTotal),
        serviceTotal: Number(data.quote.serviceTotal),
        subtotal: Number(data.quote.subtotal),
        discountAmount: Number(data.quote.discountAmount),
        taxAmount: Number(data.quote.taxAmount),
        total: Number(data.quote.total),
    },
});

// Xem trước: backend kiểm tra quy tắc QTE và tính đơn mới, chưa lưu gì
export const previewBookingModification = async (bookingId, payload) => {
    const { data } = await api.post(`/bookings/${bookingId}/modification/quote`, payload);
    return toModificationView(data);
};

// Xác nhận: lưu đơn mới, đơn chuyển sang "đã chỉnh sửa" (chỉ sửa được 1 lần)
export const updateBooking = async (bookingId, payload) => {
    const { data } = await api.put(`/bookings/${bookingId}`, payload);
    return toModificationView(data);
};

// ---------- UC16: hủy đơn đặt phòng ----------

export const fetchCancellationQuote = async (bookingId, accountId) => {
    const { data } = await api.get(`/bookings/${bookingId}/cancellation-quote`, { params: { accountId } });
    return {
        ...data,
        orderTotal: Number(data.orderTotal),
        paidAmount: Number(data.paidAmount),
        penaltyPercent: Number(data.penaltyPercent),
        penaltyAmount: Number(data.penaltyAmount),
        refundAmount: Number(data.refundAmount),
    };
};

export const cancelBooking = async (bookingId, payload) => {
    const { data } = await api.post(`/bookings/${bookingId}/cancel`, payload);
    return {
        ...data,
        penaltyPercent: Number(data.penaltyPercent),
        penaltyAmount: Number(data.penaltyAmount),
        paidAmount: Number(data.paidAmount),
        refundAmount: Number(data.refundAmount),
    };
};

// UC18: thanh toán lại đơn hết hạn. Xem trước giá mới (voucherError khác null nghĩa là mã không còn dùng được)
export const previewRepay = async (bookingId, accountId, voucherCode) => {
    const { data } = await api.post(`/bookings/${bookingId}/repay/quote`, { accountId, voucherCode: voucherCode || null });
    return data;
};

// UC18: đưa đơn về chờ thanh toán, giữ phòng thêm 15 phút; xong thì sang trang thanh toán VNPay
export const repayBooking = async (bookingId, accountId, voucherCode) => {
    const { data } = await api.post(`/bookings/${bookingId}/repay`, { accountId, voucherCode: voucherCode || null });
    return data;
};
