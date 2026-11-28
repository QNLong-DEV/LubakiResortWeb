import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '../api/client';
import { fetchMyBooking, fetchMyBookings } from '../api/bookingApi';
import { syncServerOrders } from '../utils/orderStore';

// Lịch sử đặt phòng lấy từ database: { bookings, loading, error, reload }
export const useMyBookings = (accountId) => {
    const [result, setResult] = useState({ bookings: [], loading: true, error: '' });
    const [reloadCount, setReloadCount] = useState(0);

    useEffect(() => {
        let active = true;
        setResult((prev) => ({ ...prev, loading: true, error: '' }));

        fetchMyBookings(accountId)
            .then((bookings) => {
                if (!active) return;
                syncServerOrders(bookings); // để trang thanh toán / hủy đơn đọc được đơn cũ
                setResult({ bookings, loading: false, error: '' });
            })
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

// Chi tiết một đơn: { order, loading, error, notFound }
export const useMyBooking = (bookingId, accountId) => {
    const [result, setResult] = useState({ order: null, loading: true, error: '', notFound: false });

    useEffect(() => {
        // Không có mã đơn (vd trang xem đơn mẫu) thì không gọi API
        if (bookingId == null) return undefined;
        let active = true;
        setResult({ order: null, loading: true, error: '', notFound: false });

        fetchMyBooking(bookingId, accountId)
            .then((order) => {
                if (!active) return;
                syncServerOrders([order]);
                setResult({ order, loading: false, error: '', notFound: false });
            })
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
    }, [bookingId, accountId]);

    return result;
};
