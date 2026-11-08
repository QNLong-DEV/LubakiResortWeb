import { useEffect, useSyncExternalStore } from 'react';
import { fetchRoomAvailability } from '../api/roomApi';
import { getHeldStays } from './orderStore';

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

// Lịch phòng lấy từ API #3 (GET /api/rooms/{id}/availability), giữ trong bộ nhớ theo mã phòng
// ("Phòng 101" - là id của một dòng phòng trong giỏ/đơn). getStayStatus đọc lịch này nên vẫn chạy đồng bộ.
// status: 'loading' | 'loaded' | 'error'
const schedules = new Map();
const scheduleListeners = new Set();
let scheduleVersion = 0;

const notifySchedules = () => {
    scheduleVersion += 1;
    scheduleListeners.forEach((listener) => listener());
};

const subscribeSchedules = (listener) => {
    scheduleListeners.add(listener);
    return () => scheduleListeners.delete(listener);
};

// roomId: id phòng trong database, roomCode: mã phòng dùng làm khóa ("Phòng 101")
export const loadRoomSchedule = (roomId, roomCode, force = false) => {
    const current = schedules.get(roomCode);
    if (current && current.status !== 'error' && !force) return;

    schedules.set(roomCode, { status: 'loading', ranges: current?.ranges ?? [] });
    notifySchedules();

    fetchRoomAvailability(roomId)
        .then((data) => schedules.set(roomCode, { status: 'loaded', ranges: data.bookedRanges ?? [] }))
        .catch(() => schedules.set(roomCode, { status: 'error', ranges: [] }))
        .finally(notifySchedules);
};

// Tải lịch cho các dòng phòng { id: mã phòng, roomId } và vẽ lại trang khi lịch về
export const useRoomSchedules = (rooms) => {
    useSyncExternalStore(subscribeSchedules, () => scheduleVersion);
    const key = rooms.map((room) => `${room.roomId}:${room.id}`).join('|');

    useEffect(() => {
        rooms.forEach((room) => {
            if (room.roomId) loadRoomSchedule(room.roomId, room.id);
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);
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

    // Trả phòng và nhận phòng cùng một ngày không bị tính là trùng lịch.
    // getHeldStays: đơn tạo ở trình duyệt, sẽ bỏ khi có API tạo đơn (#5)
    const schedule = schedules.get(roomId);
    const conflict = [...(schedule?.ranges ?? []), ...getHeldStays(roomId)].find(
        (booking) => checkIn < booking.checkOut && checkOut > booking.checkIn
    );
    if (conflict) {
        return {
            type: 'error',
            message: `Trùng lịch: phòng đã có khách từ ${formatDate(conflict.checkIn)} đến ${formatDate(conflict.checkOut)}. Vui lòng chọn ngày khác.`,
        };
    }

    // Chưa có lịch thì không chặn khách, backend sẽ kiểm tra lại khi tạo đơn
    if (!schedule || schedule.status === 'loading') {
        return { type: 'info', message: 'Đang kiểm tra lịch phòng...' };
    }
    if (schedule.status === 'error') {
        return { type: 'info', message: 'Chưa kiểm tra được lịch phòng. Hệ thống sẽ kiểm tra lại khi bạn thanh toán.' };
    }

    return { type: 'success', message: 'Phòng còn trống trong khoảng thời gian đã chọn.' };
};
