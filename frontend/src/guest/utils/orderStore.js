import { seedBookings } from '../data/bookings';
import { createLocalStore } from './localStore';

export const HOLD_MINUTES = 15;

// Backend chưa có API tạo đơn nên đơn mới tạm lưu ở trình duyệt, chưa ghi vào database
const orderStore = createLocalStore('lubaki_orders', []);

export const bookingStatusLabels = {
    PENDING: 'Đang chờ xác nhận',
    CONFIRMED: 'Đã xác nhận',
    CHECKED_OUT: 'Đã hoàn tất',
    CANCELLED: 'Đã hủy',
};

// Mã đơn sinh từ bookingID, ví dụ LUB-2026-000123. Database không lưu cột mã đơn
export const formatBookingCode = (order) =>
    `LUB-${new Date(order.createdAt).getFullYear()}-${String(order.id).padStart(6, '0')}`;

const isHoldExpired = (order) =>
    order.status === 'PENDING' &&
    !order.paymentReported &&
    Boolean(order.holdExpiresAt) &&
    Date.now() >= new Date(order.holdExpiresAt).getTime();

// Đơn quá hạn giữ phòng mà chưa báo thanh toán sẽ tự hủy và trả phòng
const releaseExpiredOrders = () => {
    const orders = orderStore.get();
    if (orders.some(isHoldExpired)) {
        orderStore.set(
            orders.map((order) =>
                isHoldExpired(order)
                    ? { ...order, status: 'CANCELLED', cancelledByExpiry: true }
                    : order
            )
        );
    }
    return orderStore.get();
};

export const getOrders = () => [...seedBookings, ...releaseExpiredOrders()];

export const getOrder = (id) => getOrders().find((order) => order.id === Number(id));

export const getOrdersOfAccount = (accountId) =>
    getOrders()
        .filter((order) => order.accountId === accountId)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

// Các kỳ lưu trú đang được đơn PENDING của trình duyệt này giữ chỗ
export const getHeldStays = (roomId) =>
    releaseExpiredOrders()
        .filter((order) => order.status === 'PENDING')
        .flatMap((order) => order.rooms)
        .filter((room) => room.id === roomId)
        .map(({ checkIn, checkOut }) => ({ checkIn, checkOut }));

export const createOrder = ({ accountId, contact, amountOfPeople, rooms, services, voucher, totals }) => {
    const now = new Date();
    const id = Math.max(...getOrders().map((order) => order.id)) + 1;

    const order = {
        id,
        accountId,
        status: 'PENDING',
        createdAt: now.toISOString(),
        holdExpiresAt: new Date(now.getTime() + HOLD_MINUTES * 60 * 1000).toISOString(),
        paymentReported: false,
        amountOfPeople,
        contact,
        rooms,
        services,
        fees: [],
        voucherCode: voucher?.voucherCode ?? null,
        voucher: voucher ?? null,
        discountAmount: totals.discount,
        total: totals.total,
        invoice: {
            invoiceType: 'BOOKING',
            taxPercent: totals.taxPercent,
            amount: totals.total,
            paymentMethod: 'BANK_TRANSFER',
            note: 'Chờ nhân viên kiểm tra chuyển khoản',
            status: 'PENDING',
            createAt: now.toISOString(),
        },
    };

    orderStore.set([...orderStore.get(), order]);
    return order;
};

// Khách báo đã chuyển khoản: giữ đơn PENDING để nhân viên kiểm tra và xác nhận
export const reportPayment = (id) => {
    orderStore.set(
        orderStore.get().map((order) =>
            order.id === Number(id) ? { ...order, paymentReported: true } : order
        )
    );
};
