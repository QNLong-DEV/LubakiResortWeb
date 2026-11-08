import { vouchersList } from '../data/vouchers';
import { formatPrice } from '../data/services';
import { countNights, defaultStay, getStayStatus } from './roomAvailability';

export const TAX_PERCENT = 8;

// Dòng phòng trong giỏ hàng và form đặt phòng, tương ứng một BookingDetails.
// stay = { checkIn, checkOut } khách đã chọn ở bộ lọc; không có thì dùng ngày mặc định
export const toBookingRoom = (room, stay) => ({
    id: room.code,
    roomId: room.id,
    name: room.name,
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

// Phòng chưa đặt được thì chưa tính vào đơn
export const getRoomCost = (room) =>
    getRoomProblem(room) ? 0 : room.pricePerNight * countNights(room.checkIn, room.checkOut);

// Ô số lượng có thể đang trống khi khách gõ, lúc đó tạm tính là 0
export const getServiceQuantity = (service) => Math.max(parseInt(service.quantity, 10) || 0, 0);

export const getServiceCost = (service) => service.unitPrice * getServiceQuantity(service);

const sumBy = (items, getCost) => items.reduce((sum, item) => sum + getCost(item), 0);

// Giảm giá = min(Tạm tính * %giảm / 100, maxDiscountValue). maxDiscountValue null là không giới hạn
export const calculateDiscount = (subtotal, voucher) => {
    if (!voucher) return 0;

    const discount = Math.round((subtotal * voucher.discountPercent) / 100);
    return voucher.maxDiscountValue === null ? discount : Math.min(discount, voucher.maxDiscountValue);
};

// Tổng = (Tạm tính - Giảm giá) * (1 + %thuế / 100)
export const calculateTotals = (rooms, services, voucher = null) => {
    const roomTotal = sumBy(rooms, getRoomCost);
    const serviceTotal = sumBy(services, getServiceCost);
    const subtotal = roomTotal + serviceTotal;

    const discount = calculateDiscount(subtotal, voucher);
    const afterDiscount = subtotal - discount;
    const total = Math.round(afterDiscount * (1 + TAX_PERCENT / 100));
    // Tính thuế từ tổng để các dòng hiển thị luôn cộng lại đúng bằng tổng sau khi làm tròn
    const tax = total - afterDiscount;

    return { roomTotal, serviceTotal, subtotal, discount, tax, total };
};

export const describeVoucher = (voucher) =>
    voucher.maxDiscountValue === null
        ? `Giảm ${voucher.discountPercent}%`
        : `Giảm ${voucher.discountPercent}%, tối đa ${formatPrice(voucher.maxDiscountValue)}`;

// Kiểm tra theo các cột của Vouchers: status, startAt, endAt, usageLimit, usageCount, minValueOfBooking
export const checkVoucher = (code, subtotal, vouchers = vouchersList, now = new Date()) => {
    const normalizedCode = code.trim().toUpperCase();
    const voucher = vouchers.find((item) => item.voucherCode === normalizedCode);

    if (!voucher) {
        return { voucher: null, error: 'Mã voucher không tồn tại hoặc đã hết hiệu lực.' };
    }
    if (voucher.status !== 'ACTIVE' || now > new Date(voucher.endAt)) {
        return { voucher: null, error: `Mã ${voucher.voucherCode} đã hết hạn.` };
    }
    if (now < new Date(voucher.startAt)) {
        return { voucher: null, error: `Mã ${voucher.voucherCode} chưa đến thời gian áp dụng.` };
    }
    if (voucher.usageLimit !== null && voucher.usageCount >= voucher.usageLimit) {
        return { voucher: null, error: `Mã ${voucher.voucherCode} đã hết lượt sử dụng.` };
    }
    if (subtotal < voucher.minValueOfBooking) {
        return {
            voucher: null,
            error: `Mã ${voucher.voucherCode} chỉ áp dụng cho đơn từ ${formatPrice(voucher.minValueOfBooking)}.`,
        };
    }

    return { voucher, error: '' };
};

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
