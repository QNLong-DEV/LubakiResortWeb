import { defaultStay, getStayStatus } from './roomAvailability';
import { calculateRoomStayTotal } from '../../shared/roomPricing';
import { formatPrice } from './format';

export const TAX_PERCENT = 8;

// Dòng phòng trong giỏ hàng và form đặt phòng, tương ứng một BookingDetails.
// stay = { checkIn, checkOut } khách đã chọn ở bộ lọc; không có thì dùng ngày mặc định
export const toBookingRoom = (room, stay) => ({
    id: room.code,
    roomId: room.id,
    name: room.name,
    // Loại phòng: dùng cho bộ lọc ở giỏ hàng
    roomTypeId: room.roomTypeId,
    typeName: room.typeName,
    ...(stay?.checkIn && stay?.checkOut ? { checkIn: stay.checkIn, checkOut: stay.checkOut } : defaultStay),
    pricePerNight: room.basePrice,
    maxCapacity: room.maxCapacity,
});

// Mỗi dòng tương ứng một BookingServices: serviceId, quantity và unitPrice
export const toBookingService = (service, quantity) => ({
    serviceId: service.id,
    serviceName: service.serviceName,
    unitPrice: service.servicePrice,
    quantity: String(quantity),
});

// Trả về lý do phòng chưa đặt được: thiếu ngày, sai ngày hoặc trùng lịch
export const getRoomProblem = (room) => {
    const status = getStayStatus(room.id, room.checkIn, room.checkOut);
    return status.type === 'error' ? status.message : '';
};

// Phòng chưa đặt được thì chưa tính vào đơn (áp dụng giá theo ngày QTA-05)
export const getRoomCost = (room) =>
    getRoomProblem(room) ? 0 : calculateRoomStayTotal(room.pricePerNight, room.checkIn, room.checkOut).total;

// Ô số lượng có thể đang trống khi khách gõ, lúc đó tạm tính là 0
export const getServiceQuantity = (service) => Math.max(parseInt(service.quantity, 10) || 0, 0);

export const getServiceCost = (service) => service.unitPrice * getServiceQuantity(service);

const sumBy = (items, getCost) => items.reduce((sum, item) => sum + getCost(item), 0);

// Tổng = (Tạm tính - Giảm giá) * (1 + %thuế / 100).
// discount lấy từ API báo giá (backend kiểm tra voucher và tính mức giảm), không tự tính ở trình duyệt
export const calculateTotals = (rooms, services, discount = 0) => {
    const roomTotal = sumBy(rooms, getRoomCost);
    const serviceTotal = sumBy(services, getServiceCost);
    const subtotal = roomTotal + serviceTotal;

    const appliedDiscount = Math.min(Math.max(discount, 0), subtotal);
    const afterDiscount = subtotal - appliedDiscount;
    const total = Math.round(afterDiscount * (1 + TAX_PERCENT / 100));
    // Tính thuế từ tổng để các dòng hiển thị luôn cộng lại đúng bằng tổng sau khi làm tròn
    const tax = total - afterDiscount;

    return { roomTotal, serviceTotal, subtotal, discount: appliedDiscount, tax, total };
};

export const describeVoucher = (voucher) =>
    voucher.maxDiscountValue === null
        ? `Giảm ${voucher.discountPercent}%`
        : `Giảm ${voucher.discountPercent}%, tối đa ${formatPrice(voucher.maxDiscountValue)}`;

// Những lý do khiến khách chưa thể chuyển sang bước thanh toán
export const getPaymentBlockers = (rooms, contact, amountOfPeople) => {
    const blockers = [];

    if (Object.values(contact).some((value) => !value.trim())) {
        blockers.push('Vui lòng nhập đủ tên, số điện thoại và email người đặt.');
    }
    if (rooms.length === 0) {
        blockers.push('Đơn cần có ít nhất một phòng.');
    }

    // Bookings.amountOfPeople bắt buộc và phải lớn hơn 0
    const people = parseInt(amountOfPeople, 10) || 0;
    const capacity = rooms.reduce((sum, room) => sum + room.maxCapacity, 0);
    if (people < 1) {
        blockers.push('Vui lòng nhập số khách.');
    } else if (rooms.length > 0 && people > capacity) {
        blockers.push(`Các phòng đã chọn chỉ chứa tối đa ${capacity} khách.`);
    }

    rooms.forEach((room) => {
        const problem = getRoomProblem(room);
        if (problem) {
            blockers.push(`${room.id}: ${problem}`);
        }
    });

    return blockers;
};
