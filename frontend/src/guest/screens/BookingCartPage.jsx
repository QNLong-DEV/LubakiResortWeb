import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import CartHeaderFilter from '../components/CartHeaderFilter';
import CartTable from '../components/CartTable';
import CartSummary from '../components/CartSummary';
import { clearCart, removeFromCart, useCart } from '../utils/cartStore';
import { useRoomSchedules } from '../utils/roomAvailability';
import { useRooms } from '../hooks/useRooms';
import '../styles/BookingCartPage.css';

/*
 * TRANG GIỎ HÀNG (/cart)
 * Luồng:
 *   1. Đọc các phòng khách đã thêm vào giỏ (lưu ở localStorage, xem utils/cartStore.js).
 *   2. Tải lịch đặt của từng phòng để CartTable cảnh báo phòng bị trùng ngày.
 *   3. Tải danh sách phòng từ API để lấy thông tin đầy đủ (ảnh, loại, tầng, sức chứa...).
 *   4. Lọc theo ô tìm kiếm + loại phòng rồi hiển thị bảng.
 *   5. Bấm "Đặt phòng" -> sang /bookingform mang theo TOÀN BỘ giỏ (không theo bộ lọc).
 */
const BookingCartPage = () => {
    const navigate = useNavigate();

    // (1) Phòng trong giỏ, tự cập nhật khi giỏ thay đổi ở bất kỳ đâu
    const cartRooms = useCart();

    // (2) Tải lịch phòng; kết quả được bảng dùng qua getRoomProblem để báo "trùng lịch"
    useRoomSchedules(cartRooms);

    // (3) Danh sách phòng từ API, đổi thành Map theo id để tra nhanh: roomsById.get(roomId)
    const { rooms: allRooms } = useRooms();
    const roomsById = useMemo(() => new Map(allRooms.map((room) => [room.id, room])), [allRooms]);

    // Loại phòng của một phòng trong giỏ. Phòng thêm vào giỏ từ bản cũ chưa lưu typeName thì tra từ API
    const typeOf = useMemo(
        () => (room) => room.typeName || roomsById.get(room.roomId)?.typeName || 'Khác',
        [roomsById]
    );

    // (4) Bộ lọc
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedType, setSelectedType] = useState(''); // '' = tất cả loại phòng

    // Các loại phòng đang có trong giỏ + số phòng mỗi loại -> hiện trong menu "Lọc phòng"
    const typeOptions = useMemo(() => {
        const counts = new Map();
        cartRooms.forEach((room) => counts.set(typeOf(room), (counts.get(typeOf(room)) ?? 0) + 1));
        return [...counts]
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => a.name.localeCompare(b.name, 'vi'));
    }, [cartRooms, typeOf]);

    // Loại đang chọn mà không còn phòng nào trong giỏ (vừa xóa hết) thì coi như không lọc
    const activeType = typeOptions.some((option) => option.name === selectedType) ? selectedType : '';

    // Giữ phòng khớp CẢ HAI điều kiện: đúng loại (nếu có chọn) và tên/mã chứa từ khóa
    const keyword = searchTerm.trim().toLowerCase();
    const filteredRooms = cartRooms.filter(
        (room) =>
            (!activeType || typeOf(room) === activeType)
            && (room.name.toLowerCase().includes(keyword) || room.id.toLowerCase().includes(keyword))
    );
    const isFiltering = Boolean(activeType || keyword);

    return (
        <div className="booking-cart-page">
            <Navbar />

            <main className="booking-cart-container">
                <CartHeaderFilter
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                    typeOptions={typeOptions}
                    selectedType={activeType}
                    onSelectType={setSelectedType}
                />

                <div className="cart-content-grid">
                    <CartTable
                        rooms={filteredRooms}
                        roomsById={roomsById}
                        // Giỏ có phòng nhưng lọc không ra -> báo "không khớp" thay vì "giỏ trống"
                        emptyMessage={
                            isFiltering && cartRooms.length > 0
                                ? 'Không có phòng nào khớp với bộ lọc.'
                                : 'Giỏ hàng của bạn hiện đang trống.'
                        }
                        onRemoveRoom={(roomId) => removeFromCart([roomId])}
                    />
                    {/* (5) Đặt phòng luôn mang cả giỏ, bộ lọc chỉ để xem */}
                    <CartSummary
                        rooms={cartRooms}
                        onCheckout={() => navigate('/bookingform', { state: { rooms: cartRooms } })}
                        onClearCart={clearCart}
                    />
                </div>
            </main>
        </div>
    );
};

export default BookingCartPage;
