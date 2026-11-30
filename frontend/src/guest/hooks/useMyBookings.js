import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '../api/client';
import { fetchMyBooking, fetchMyBookings } from '../api/bookingApi';

/*
 * HOOK LẤY ĐƠN ĐẶT PHÒNG CỦA KHÁCH TỪ DATABASE
 * Cả hai hook dùng cùng một khuôn:
 *   - gọi API trong useEffect, có cờ `active` để bỏ kết quả về muộn khi component đã rời trang
 *     hoặc khi tham số đổi (tránh hiện nhầm đơn cũ);
 *   - reload(): tăng reloadCount -> useEffect chạy lại -> tải lại dữ liệu mới nhất.
 */

// Lịch sử đặt phòng (API #8): { bookings, loading, error, reload }
export const useMyBookings = (accountId) => {
    const [result, setResult] = useState({ bookings: [], loading: true, error: '' });
    const [reloadCount, setReloadCount] = useState(0);

    useEffect(() => {
        let active = true;
        setResult((prev) => ({ ...prev, loading: true, error: '' }));

        fetchMyBookings(accountId)
            .then((bookings) => active && setResult({ bookings, loading: false, error: '' }))
            .catch((error) => active && setResult({
                bookings: [],
                loading: false,
                error: getErrorMessage(error, 'Không tải được lịch sử đặt phòng.'),
            }));

        return () => {
            active = false;
        };
    }, [accountId, reloadCount]);

    const reload = useCallback(() => setReloadCount((count) => count + 1), []);
    return { ...result, reload };
};

// Chi tiết một đơn (API #9): { order, loading, error, notFound, reload }
// notFound = true khi backend trả 404 (đơn không tồn tại hoặc không thuộc tài khoản này - BM-06)
export const useMyBooking = (bookingId, accountId) => {
    const [result, setResult] = useState({ order: null, loading: true, error: '', notFound: false });
    const [reloadCount, setReloadCount] = useState(0);

    useEffect(() => {
        // Không có mã đơn (vd trang xem đơn mẫu) thì không gọi API
        if (bookingId == null) return undefined;
        let active = true;
        // Tải lại (reload) thì giữ đơn cũ trên màn hình trong lúc chờ, không nháy "Đang tải"
        setResult((prev) => (prev.order && reloadCount > 0 ? prev : { order: null, loading: true, error: '', notFound: false }));

        fetchMyBooking(bookingId, accountId)
            .then((order) => active && setResult({ order, loading: false, error: '', notFound: false }))
            .catch((error) => {
                if (!active) return;
                const notFound = error?.response?.status === 404;
                setResult({
                    order: null,
                    loading: false,
                    notFound,
                    error: notFound ? '' : getErrorMessage(error, 'Không tải được đơn đặt phòng.'),
                });
            });

        return () => {
            active = false;
        };
    }, [bookingId, accountId, reloadCount]);

    const reload = useCallback(() => setReloadCount((count) => count + 1), []);
    return { ...result, reload };
};
