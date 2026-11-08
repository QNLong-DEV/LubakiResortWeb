import { api } from './client';

// Dữ liệu gửi lên API tạo đơn: chỉ gửi mã phòng, ngày, mã dịch vụ, số lượng và mã voucher.
// Giá tiền do backend lấy từ database, không gửi từ trình duyệt.
export const toCreateBookingPayload = ({ accountId, contact, amountOfPeople, rooms, services, voucherCode }) => ({
    accountId,
    nameOfCustomer: contact.fullName,
    phoneOfCustomer: contact.phone,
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
