import { useEffect, useState, useSyncExternalStore } from 'react';
import { getErrorMessage } from '../api/client';
import { fetchRoom, fetchRooms } from '../api/roomApi';

// Danh sách phòng giữ trong bộ nhớ (không lưu localStorage): các màn hình dùng chung một lần gọi API,
// tải lại trang thì lấy dữ liệu mới từ database.
let state = { rooms: [], loading: false, loaded: false, error: '' };
const listeners = new Set();
let request = null;

const setState = (patch) => {
    state = { ...state, ...patch };
    listeners.forEach((listener) => listener());
};

const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

// force = true để tải lại, ví dụ sau khi đặt phòng xong
export const loadRooms = (force = false) => {
    if (request && !force) return request;

    setState({ loading: true, error: '' });
    request = fetchRooms()
        .then((rooms) => setState({ rooms, loading: false, loaded: true }))
        .catch((error) => {
            request = null; // cho phép thử lại
            setState({ loading: false, error: getErrorMessage(error, 'Không tải được danh sách phòng.') });
        });
    return request;
};

// Danh sách phòng đang hoạt động: { rooms, loading, error, reload }
export const useRooms = () => {
    const snapshot = useSyncExternalStore(subscribe, () => state);

    useEffect(() => {
        if (!state.loaded) loadRooms();
    }, []);

    return {
        rooms: snapshot.rooms,
        // Lần render đầu, trước khi gọi API, cũng coi là đang tải để không hiện "không có phòng"
        loading: snapshot.loading || (!snapshot.loaded && !snapshot.error),
        error: snapshot.error,
        reload: () => loadRooms(true),
    };
};

// Chi tiết một phòng: { room, loading, error, notFound }.
// Có sẵn trong danh sách thì hiện ngay, đồng thời vẫn gọi API để lấy đủ ảnh và dữ liệu mới nhất.
export const useRoom = (roomId) => {
    const cached = state.rooms.find((room) => room.id === Number(roomId)) ?? null;
    const [result, setResult] = useState({ room: cached, loading: !cached, error: '', notFound: false });

    useEffect(() => {
        let active = true;
        setResult((prev) => ({ ...prev, loading: !prev.room, error: '', notFound: false }));

        fetchRoom(roomId)
            .then((room) => active && setResult({ room, loading: false, error: '', notFound: false }))
            .catch((error) => {
                if (!active) return;
                const notFound = error?.response?.status === 404;
                setResult({
                    room: null,
                    loading: false,
                    notFound,
                    error: notFound ? '' : getErrorMessage(error, 'Không tải được thông tin phòng.'),
                });
            });

        return () => {
            active = false;
        };
    }, [roomId]);

    return result;
};

// ---------------------------------------------------------------------------
// Bộ lọc danh sách phòng (trang /rooms)
// filters = { keyword, checkIn, checkOut, tier, guests, priceFrom, priceTo }; null = không lọc
// ---------------------------------------------------------------------------

// Bỏ dấu tiếng Việt để tìm "phong don" cũng ra "Phòng đơn"
const normalize = (text) =>
    String(text ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase()
        .trim();

// Hạng phòng = phần trước " - " trong tên loại phòng, ví dụ "VIP - Phòng đôi" -> "VIP"
export const getRoomTier = (room) => room.typeName.split(' - ')[0];

export const hasDateFilter = (filters) => Boolean(filters?.checkIn && filters?.checkOut);

// Lọc ngay trên trình duyệt: tên/mã phòng, hạng phòng, số khách, khoảng giá, còn trống theo ngày
export const applyRoomFilters = (rooms, filters) => {
    if (!filters) return rooms;
    const keyword = normalize(filters.keyword);

    return rooms.filter((room) => {
        if (keyword && !normalize(`${room.name} ${room.code} ${room.typeName}`).includes(keyword)) return false;
        if (filters.tier && filters.tier !== 'Tất cả' && getRoomTier(room) !== filters.tier) return false;
        if (filters.guests && room.maxCapacity < filters.guests) return false;
        if (filters.priceFrom != null && Number(room.basePrice) < filters.priceFrom) return false;
        if (filters.priceTo != null && Number(room.basePrice) > filters.priceTo) return false;
        // Có lọc theo ngày: chỉ giữ phòng còn trống trong khoảng đó
        if (hasDateFilter(filters) && room.available === false) return false;
        return true;
    });
};

// Danh sách phòng đã lọc: { rooms, loading, error, reload }.
// Có ngày nhận/trả thì gọi GET /api/rooms?checkIn=&checkOut= để backend báo phòng nào còn trống;
// không có ngày thì dùng danh sách chung của useRooms().
export const useRoomSearch = (filters) => {
    const base = useRooms();
    const dateKey = hasDateFilter(filters) ? `${filters.checkIn}|${filters.checkOut}` : '';
    const [dated, setDated] = useState({ key: '', rooms: [], loading: false, error: '' });
    const [reloadCount, setReloadCount] = useState(0);

    useEffect(() => {
        if (!dateKey) return undefined;
        let active = true;
        const [checkIn, checkOut] = dateKey.split('|');
        setDated({ key: dateKey, rooms: [], loading: true, error: '' });

        fetchRooms({ checkIn, checkOut })
            .then((rooms) => active && setDated({ key: dateKey, rooms, loading: false, error: '' }))
            .catch((error) => active && setDated({
                key: dateKey,
                rooms: [],
                loading: false,
                error: getErrorMessage(error, 'Không kiểm tra được phòng trống theo ngày đã chọn.'),
            }));

        return () => {
            active = false;
        };
    }, [dateKey, reloadCount]);

    if (!dateKey) {
        return { ...base, rooms: applyRoomFilters(base.rooms, filters) };
    }
    return {
        rooms: applyRoomFilters(dated.rooms, filters),
        loading: dated.loading || dated.key !== dateKey,
        error: dated.error,
        reload: () => setReloadCount((count) => count + 1),
    };
};
