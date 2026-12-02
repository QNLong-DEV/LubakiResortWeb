import { api, API_URL } from './client';

// Ảnh dùng khi phòng chưa có ảnh trong database
const FALLBACK_IMAGE =
    'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=80';

const resolveImageUrl = (url) => {
    if (!url) return FALLBACK_IMAGE;
    try {
        return new URL(url, API_URL).href;
    } catch {
        return url;
    }
};

// floorNumber 0 là Lối Vào và 5 là Sky Bar, hai không gian chung không có phòng nghỉ
export const getFloorLabel = (floorNumber) => {
    if (floorNumber === 0) return 'Lối Vào';
    if (floorNumber === 5) return 'Sky Bar';
    return `Tầng ${floorNumber}`;
};

// Đổi dữ liệu API (CustomerRoomResponse) sang dạng các component đang dùng.
// available: true/false khi có lọc theo ngày, null khi không lọc.
export const toRoomView = (room) => {
    const images = room.images?.length ? room.images.map(resolveImageUrl) : [FALLBACK_IMAGE];
    const isAvailable = room.status === 'ACTIVE' && room.available !== false;

    return {
        ...room,
        code: `Phòng ${room.roomNumber}`,
        isAvailable,
        statusLabel: isAvailable ? 'Sẵn sàng' : 'Đã kín lịch',
        price: `${Number(room.basePrice).toLocaleString('vi-VN')} ₫`,
        category: `${room.roomTypeName.toUpperCase()} • ${room.areaM2} M²`,
        name: room.roomName,
        desc: room.description,
        bed: room.bedInfo,
        typeName: room.roomTypeName,
        floorLabel: getFloorLabel(room.floorNumber),
        images,
        image: images[0],
    };
};

// API #1: danh sách phòng đang hoạt động. params: { checkIn, checkOut, guests, roomTypeId } (đều không bắt buộc)
export const fetchRooms = async (params = {}) => {
    const { data } = await api.get('/rooms', { params });
    return data.map(toRoomView);
};

// API #2: chi tiết một phòng
export const fetchRoom = async (roomId) => {
    const { data } = await api.get(`/rooms/${roomId}`);
    return toRoomView(data);
};

// API #3: lịch phòng. Không truyền ngày thì chỉ lấy các khoảng ngày đã kín (bookedRanges)
export const fetchRoomAvailability = async (roomId, checkIn, checkOut) => {
    const params = checkIn && checkOut ? { checkIn, checkOut } : {};
    const { data } = await api.get(`/rooms/${roomId}/availability`, { params });
    return data;
};
