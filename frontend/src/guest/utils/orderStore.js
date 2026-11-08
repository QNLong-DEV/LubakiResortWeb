import { createLocalStore } from './localStore';

export const HOLD_MINUTES = 15;

// Đơn lấy từ database qua API #8/#9 (syncServerOrders) hoặc vừa tạo qua API #5 (saveCreatedOrder).
// Trình duyệt giữ bản sao để trang thanh toán và hủy đơn đọc được cho tới khi có API #6, #10.
const orderStore = createLocalStore('lubaki_orders', []);

// Đủ 7 trạng thái của BookingStatus ở backend
export const bookingStatusLabels = {
    PENDING: 'Đang chờ xác nhận',
    CONFIRMED: 'Đã xác nhận',
    CHECKED_IN: 'Đang lưu trú',
    CHECKED_OUT: 'Đã hoàn tất',
    CANCELLED: 'Đã hủy',
    REJECTED: 'Bị từ chối',
    EXPIRED: 'Hết hạn giữ phòng',
};

// Giai đoạn phát triển: mã đơn chính là bookingID trong database, ví dụ #16
export const formatBookingCode = (order) => `#${order.id}`;

// Chuẩn hóa mã khách gõ vào ("16", "#16", " #16 ") thành bookingID để so khớp
export const parseBookingCode = (code) => String(code ?? '').trim().replace(/^#/, '');

const isHoldExpired = (order) =>
    order.status === 'PENDING' &&
    !order.paymentReported &&
    Boolean(order.holdExpiresAt) &&
    Date.now() >= new Date(order.holdExpiresAt).getTime();

export const getOrders = () => orderStore.get();

export const getOrder = (id) => getOrders().find((order) => order.id === Number(id));

// Các kỳ lưu trú đang được đơn PENDING còn hạn giữ phòng của tài khoản này chiếm chỗ
export const getHeldStays = (roomId) =>
    getOrders()
        .filter((order) => order.status === 'PENDING' && !isHoldExpired(order))
        .flatMap((order) => order.rooms)
        .filter((room) => room.id === roomId)
        .map(({ checkIn, checkOut }) => ({ checkIn, checkOut }));

// Ghi đè bản sao bằng dữ liệu database (nguồn đúng). Chỉ giữ cờ "đã báo chuyển khoản" của trình duyệt
// vì backend chưa có API #6 để lưu việc này.
export const syncServerOrders = (serverOrders) => {
    const local = new Map(orderStore.get().map((order) => [order.id, order]));
    serverOrders.forEach((order) => {
        local.set(order.id, {
            ...order,
            paymentReported: order.paymentReported || Boolean(local.get(order.id)?.paymentReported),
        });
    });
    orderStore.set([...local.values()]);
};

// Lưu bản sao của đơn vừa tạo qua API #5 để chuyển ngay sang trang thanh toán.
// Mọi số tiền lấy từ kết quả backend trả về (server.quote), không tự tính lại.
export const saveCreatedOrder = ({ server, accountId, contact, amountOfPeople, rooms, services }) => {
    const { quote } = server;
    const findRoomLine = (room) =>
        quote.rooms.find(
            (line) => line.roomId === room.roomId && line.checkInDate === room.checkIn && line.checkOutDate === room.checkOut
        );
    const findServiceLine = (service) => quote.services.find((line) => line.serviceId === service.serviceId);

    const order = {
        id: server.bookingId,
        bookingCode: server.bookingCode,
        accountId,
        status: server.status,
        createdAt: server.createdAt,
        holdExpiresAt: server.holdExpiresAt,
        paymentReported: false,
        amountOfPeople: parseInt(amountOfPeople, 10),
        contact,
        rooms: rooms.map((room) => {
            const line = findRoomLine(room);
            return {
                ...room,
                pricePerNight: Number(line?.pricePerNight ?? room.pricePerNight),
                numberOfNight: line?.numberOfNight ?? 0,
                cost: Number(line?.cost ?? 0),
            };
        }),
        services: services
            .filter((service) => findServiceLine(service))
            .map((service) => {
                const line = findServiceLine(service);
                return { ...service, quantity: line.quantity, unitPrice: Number(line.unitPrice), cost: Number(line.cost) };
            }),
        fees: [],
        voucherCode: quote.voucherCode,
        discountAmount: Number(quote.discountAmount),
        taxAmount: Number(quote.taxAmount),
        total: Number(server.invoiceAmount),
        invoice: {
            id: server.invoiceId,
            invoiceType: 'BOOKING',
            taxPercent: Number(quote.taxPercent),
            amount: Number(server.invoiceAmount),
            paymentMethod: server.paymentMethod,
            note: null,
            status: server.invoiceStatus,
            createAt: server.createdAt,
        },
        invoices: [],
        cancellation: null,
    };

    orderStore.set([...orderStore.get().filter((item) => item.id !== order.id), order]);
    return order;
};

// Khách báo đã chuyển khoản: giữ đơn PENDING để nhân viên kiểm tra và xác nhận (chưa có API #6)
export const reportPayment = (id) => {
    orderStore.set(
        orderStore.get().map((order) =>
            order.id === Number(id) ? { ...order, paymentReported: true } : order
        )
    );
};

// Tiền phòng, dịch vụ và thuế của đơn. Thuế lấy từ backend (taxAmount) nếu có.
export const getOrderCosts = (order) => {
    const roomTotal = order.rooms.reduce((sum, room) => sum + room.cost, 0);
    const serviceTotal = order.services.reduce((sum, srv) => sum + srv.cost, 0);
    const feeTotal = (order.fees ?? []).reduce((sum, fee) => sum + fee.amountOfFee, 0);
    const tax = order.taxAmount ?? order.total - feeTotal - (roomTotal + serviceTotal - order.discountAmount);
    return { roomTotal, serviceTotal, tax };
};

// Backend chưa có API để khách tự hủy (#10) nên tạm ghi nhận ở trình duyệt, chưa ghi vào database.
// Lần tải đơn tiếp theo từ database sẽ hiện lại trạng thái thật.
export const cancelOrder = (id, cancellation) => {
    const orderId = Number(id);
    orderStore.set(
        orderStore.get().map((order) =>
            order.id === orderId ? { ...order, status: 'CANCELLED', cancellation } : order
        )
    );
};
