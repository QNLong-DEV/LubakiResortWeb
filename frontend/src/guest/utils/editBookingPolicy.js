import { getCheckInDate } from './cancellationPolicy';

// Quy tắc chỉnh sửa đơn đặt phòng (tài liệu mục 2.6.5, UC13)
export const EDIT_LOCK_HOURS = 72; // QTE-01: chỉ sửa khi còn ít nhất 72 giờ trước giờ check-in
export const CHECK_IN_TIME = '14:00'; // QTA-03
export const CHECK_OUT_TIME = '12:00';
const EDITABLE_STATUSES = ['PENDING', 'CONFIRMED'];

// Thời điểm nhận phòng sớm nhất của đơn, tính theo giờ check-in 14:00
export const getCheckInDateTime = (order) => new Date(`${getCheckInDate(order)}T${CHECK_IN_TIME}:00`);

// Kiểm tra đơn có được cập nhật không, trả về từng điều kiện để hiển thị cho khách
export const checkEditEligibility = (order, now = new Date()) => {
    const hoursLeft = Math.floor((getCheckInDateTime(order) - now) / 36e5);
    const rules = [
        {
            id: 'STATUS',
            label: 'Đơn ở trạng thái "Chờ thanh toán" hoặc "Đã thanh toán"',
            passed: EDITABLE_STATUSES.includes(order.status),
        },
        {
            id: 'QTE-01',
            label: `Còn ít nhất ${EDIT_LOCK_HOURS} giờ trước giờ check-in`,
            detail: hoursLeft > 0 ? `Còn khoảng ${hoursLeft} giờ` : 'Đã qua giờ check-in',
            passed: hoursLeft >= EDIT_LOCK_HOURS,
        },
        {
            id: 'QTE-02',
            label: 'Đơn chưa dùng lượt chỉnh sửa (đơn đã thanh toán chỉ sửa 1 lần; đơn chưa thanh toán sửa không giới hạn)',
            passed: !order.isModified,
        },
    ];
    return { rules, eligible: rules.every((rule) => rule.passed) };
};

// Trả phòng và nhận phòng cùng một ngày không bị tính là trùng lịch
export const findConflict = (ranges, checkIn, checkOut) =>
    ranges.find((range) => checkIn < range.checkOut && checkOut > range.checkIn);
