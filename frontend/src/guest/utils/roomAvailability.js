import { useEffect, useSyncExternalStore } from 'react';
import { fetchRoomAvailability } from '../api/roomApi';
import { formatDate } from './format';

/*
 * NGÀY LƯU TRÚ VÀ LỊCH PHÒNG
 * Mọi ngày trong file này dùng chuỗi "YYYY-MM-DD" (giống giá trị của input type="date"),
 * nên so sánh trước/sau bằng toán tử chuỗi được: "2026-12-05" < "2026-12-07".
 */

const MS_PER_DAY = 24 * 60 * 60 * 1000;

// Date -> "YYYY-MM-DD" theo giờ máy khách.
// Không dùng toISOString vì nó đổi sang UTC, gần nửa đêm có thể lùi về hôm trước theo giờ Việt Nam
const toDateValue = (date) => {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
};

// "YYYY-MM-DD" -> [năm, tháng, ngày] dạng số
const parseDateValue = (value) => value.split('-').map(Number);

// Hôm nay dạng "YYYY-MM-DD"
export const getToday = () => toDateValue(new Date());

// Cộng/trừ ngày: addDays("2026-12-30", 3) -> "2027-01-02" (Date tự xử lý qua tháng, qua năm)
export const addDays = (value, days) => {
    const [year, month, day] = parseDateValue(value);
    return toDateValue(new Date(year, month - 1, day + days));
};

// Số đêm giữa 2 ngày. Dùng Date.UTC để không bị lệch 1 giờ ở các nước có giờ mùa hè
export const countNights = (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return 0;
    const [inYear, inMonth, inDay] = parseDateValue(checkIn);
    const [outYear, outMonth, outDay] = parseDateValue(checkOut);
    const nights = (Date.UTC(outYear, outMonth - 1, outDay) - Date.UTC(inYear, inMonth - 1, inDay)) / MS_PER_DAY;
    return Math.max(nights, 0);
};

// Ngày lưu trú gợi ý khi thêm phòng vào giỏ: nhận phòng sau 7 ngày, ở 4 đêm
const today = getToday();
export const defaultStay = {
    checkIn: addDays(today, 7),
    checkOut: addDays(today, 11),
};

/*
 * LỊCH PHÒNG (bộ nhớ dùng chung cho mọi trang)
 * Lấy từ API GET /api/rooms/{id}/availability -> bookedRanges: các khoảng ngày đã có đơn
 * (backend đã tính cả đơn PENDING đang giữ chỗ, CONFIRMED, CHECKED_IN).
 * Khóa của Map là mã phòng "Phòng 101" (id của dòng phòng trong giỏ/đơn).
 * Mỗi phần tử: { status: 'loading' | 'loaded' | 'error', ranges: [{ checkIn, checkOut }] }
 */
const schedules = new Map();
const scheduleListeners = new Set();
let scheduleVersion = 0; // tăng mỗi khi lịch đổi để React biết cần vẽ lại

const notifySchedules = () => {
    scheduleVersion += 1;
    scheduleListeners.forEach((listener) => listener());
};

const subscribeSchedules = (listener) => {
    scheduleListeners.add(listener);
    return () => scheduleListeners.delete(listener);
};

// Tải lịch một phòng. Đã có (và không lỗi) thì bỏ qua, trừ khi force = true để tải lại
// roomId: id phòng trong database; roomCode: khóa lưu trong Map ("Phòng 101")
export const loadRoomSchedule = (roomId, roomCode, force = false) => {
    const current = schedules.get(roomCode);
    if (current && current.status !== 'error' && !force) return;

    // Đánh dấu đang tải (giữ lịch cũ nếu có để giao diện không nháy)
    schedules.set(roomCode, { status: 'loading', ranges: current?.ranges ?? [] });
    notifySchedules();

    fetchRoomAvailability(roomId)
        .then((data) => schedules.set(roomCode, { status: 'loaded', ranges: data.bookedRanges ?? [] }))
        .catch(() => schedules.set(roomCode, { status: 'error', ranges: [] }))
        .finally(notifySchedules);
};

// Hook: tải lịch cho danh sách phòng [{ id: mã phòng, roomId }] và vẽ lại component khi lịch về
export const useRoomSchedules = (rooms) => {
    useSyncExternalStore(subscribeSchedules, () => scheduleVersion);
    // Chỉ tải lại khi danh sách phòng thật sự đổi (so sánh bằng chuỗi khóa)
    const key = rooms.map((room) => `${room.roomId}:${room.id}`).join('|');

    useEffect(() => {
        rooms.forEach((room) => {
            if (room.roomId) loadRoomSchedule(room.roomId, room.id);
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);
};

/*
 * Kiểm tra ngày lưu trú của một phòng, trả về { type, message } để hiện dưới phòng:
 *   'error'   -> chặn đặt (thiếu ngày, ngày sai, trùng lịch)
 *   'info'    -> chưa biết (đang tải lịch / tải lỗi), KHÔNG chặn vì backend sẽ kiểm tra lại khi tạo đơn
 *   'success' -> phòng trống
 */
export const getStayStatus = (roomId, checkIn, checkOut) => {
    // 1. Kiểm tra ngày nhập vào
    if (!checkIn || !checkOut) {
        return { type: 'error', message: 'Vui lòng chọn đủ ngày check-in và check-out.' };
    }
    if (checkIn < getToday()) {
        return { type: 'error', message: 'Ngày check-in không được ở trong quá khứ.' };
    }
    if (checkOut <= checkIn) {
        return { type: 'error', message: 'Ngày check-out phải sau ngày check-in.' };
    }

    // 2. Trùng lịch: hai khoảng [in, out) giao nhau khi in mới < out cũ VÀ out mới > in cũ.
    //    Ngày trả phòng của đơn này trùng ngày nhận phòng của đơn kia thì KHÔNG tính là trùng.
    const schedule = schedules.get(roomId);
    const conflict = (schedule?.ranges ?? []).find(
        (booking) => checkIn < booking.checkOut && checkOut > booking.checkIn
    );
    if (conflict) {
        return {
            type: 'error',
            message: `Trùng lịch: phòng đã có khách từ ${formatDate(conflict.checkIn)} đến ${formatDate(conflict.checkOut)}. Vui lòng chọn ngày khác.`,
        };
    }

    // 3. Chưa có lịch thì không chặn khách, backend sẽ kiểm tra lại khi tạo đơn
    if (!schedule || schedule.status === 'loading') {
        return { type: 'info', message: 'Đang kiểm tra lịch phòng...' };
    }
    if (schedule.status === 'error') {
        return { type: 'info', message: 'Chưa kiểm tra được lịch phòng. Hệ thống sẽ kiểm tra lại khi bạn thanh toán.' };
    }

    return { type: 'success', message: 'Phòng còn trống trong khoảng thời gian đã chọn.' };
};
