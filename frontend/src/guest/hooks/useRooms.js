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
