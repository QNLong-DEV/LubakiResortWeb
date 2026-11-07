import { seedBookings } from '../data/bookings';
import { createLocalStore } from './localStore';

export const HOLD_MINUTES = 15;

// Backend chưa có API tạo đơn nên đơn mới tạm lưu ở trình duyệt, chưa ghi vào database
const orderStore = createLocalStore('lubaki_orders', []);
// Đơn mẫu nằm trong code nên thông tin hủy của chúng lưu riêng theo mã đơn
const seedCancellationStore = createLocalStore('lubaki_seed_cancellations', {});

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

const withSeedCancellation = (order) => {
    const cancellation = seedCancellationStore.get()[order.id];
    return cancellation ? { ...order, status: 'CANCELLED', cancellation } : order;
};

export const getOrders = () => [...seedBookings.map(withSeedCancellation), ...releaseExpiredOrders()];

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

export const getOrderCosts = (order) => {
    const roomTotal = order.rooms.reduce((sum, room) => sum + room.cost, 0);
    const serviceTotal = order.services.reduce((sum, srv) => sum + srv.cost, 0);
    const tax = order.total - (roomTotal + serviceTotal - order.discountAmount);
    return { roomTotal, serviceTotal, tax };
};

export const useSeedCancellations = seedCancellationStore.useValue;

// Nhân viên ghi nhận khách không đến trong database. Mã trong database chỉ trùng với đơn mẫu,
// đơn tạo ở trình duyệt chưa có trong database nên không ghép theo mã được.
export const mergeServerCancellations = (cancellations) => {
    const merged = { ...seedCancellationStore.get() };
    cancellations
        .filter(({ bookingId }) => seedBookings.some((order) => order.id === bookingId))
        .forEach(({ bookingId, ...cancellation }) => {
            merged[bookingId] = cancellation;
        });
    seedCancellationStore.set(merged);
};

// Backend chưa có API để khách tự hủy và gửi mail nên tạm ghi nhận ở trình duyệt, chưa ghi vào database
export const cancelOrder = (id, cancellation) => {
    const orderId = Number(id);

    if (seedBookings.some((order) => order.id === orderId)) {
        seedCancellationStore.set({ ...seedCancellationStore.get(), [orderId]: cancellation });
        return;
    }

    orderStore.set(
        orderStore.get().map((order) =>
            order.id === orderId ? { ...order, status: 'CANCELLED', cancellation } : order
        )
    );
};
