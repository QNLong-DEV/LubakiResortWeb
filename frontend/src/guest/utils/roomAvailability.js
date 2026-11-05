const MS_PER_DAY = 24 * 60 * 60 * 1000;

// Mọi ngày trong file này dùng định dạng YYYY-MM-DD của input type="date",
// nên có thể so sánh trực tiếp bằng toán tử chuỗi.
const toDateValue = (date) => {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
};

const parseDateValue = (value) => value.split('-').map(Number);

export const formatDate = (value) => value.split('-').reverse().join('/');

// Không dùng toISOString vì nó đổi sang UTC, có thể lùi về hôm trước theo giờ Việt Nam
export const getToday = () => toDateValue(new Date());

export const addDays = (value, days) => {
    const [year, month, day] = parseDateValue(value);
    return toDateValue(new Date(year, month - 1, day + days));
};

export const countNights = (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return 0;

    const [inYear, inMonth, inDay] = parseDateValue(checkIn);
    const [outYear, outMonth, outDay] = parseDateValue(checkOut);
    const nights =
        (Date.UTC(outYear, outMonth - 1, outDay) - Date.UTC(inYear, inMonth - 1, inDay)) /
        MS_PER_DAY;

    return Math.max(nights, 0);
};

const today = getToday();

export const defaultStay = {
    checkIn: addDays(today, 7),
    checkOut: addDays(today, 11),
};

// Lịch đặt mẫu, tính theo ngày hiện tại. Backend chưa có API nên sau này thay bằng lời gọi API
const mockRoomBookings = {
    'Phòng V201': [{ checkIn: addDays(today, 14), checkOut: addDays(today, 18) }],
    'Phòng S101': [{ checkIn: addDays(today, 20), checkOut: addDays(today, 23) }],
    'Phòng S102': [{ checkIn: addDays(today, 9), checkOut: addDays(today, 12) }],
    'Phòng S104': [
        { checkIn: addDays(today, 3), checkOut: addDays(today, 5) },
        { checkIn: addDays(today, 15), checkOut: addDays(today, 17) },
    ],
};

export const getStayStatus = (roomId, checkIn, checkOut) => {
    if (!checkIn || !checkOut) {
        return { type: 'error', message: 'Vui lòng chọn đủ ngày check-in và check-out.' };
    }
    if (checkIn < getToday()) {
        return { type: 'error', message: 'Ngày check-in không được ở trong quá khứ.' };
    }
    if (checkOut <= checkIn) {
        return { type: 'error', message: 'Ngày check-out phải sau ngày check-in.' };
    }

    // Trả phòng và nhận phòng cùng một ngày không bị tính là trùng lịch
    const conflict = (mockRoomBookings[roomId] ?? []).find(
        (booking) => checkIn < booking.checkOut && checkOut > booking.checkIn
    );
    if (conflict) {
        return {
            type: 'error',
            message: `Trùng lịch: phòng đã có khách từ ${formatDate(conflict.checkIn)} đến ${formatDate(conflict.checkOut)}. Vui lòng chọn ngày khác.`,
        };
    }

    return { type: 'success', message: 'Phòng còn trống trong khoảng thời gian đã chọn.' };
};
