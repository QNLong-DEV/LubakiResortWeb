import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import BookingContactInfo from '../components/BookingContactInfo';
import BookingRoomList from '../components/BookingRoomList';
import BookingExtraServices from '../components/BookingExtraServices';
import BookingPaymentSummary from '../components/BookingPaymentSummary';
import { useLocation } from 'react-router-dom';
import { getDisplayName, useCurrentUser } from '../utils/authStore';
import { useRoomSchedules } from '../utils/roomAvailability';
import '../styles/BookingPage.css';

/*
 * FORM ĐẶT PHÒNG (/bookingform) - UC11, UC12, UC14
 * Luồng:
 *   1. Nhận danh sách phòng từ giỏ hàng hoặc nút "Đặt ngay" (qua location.state).
 *   2. Trang cha giữ toàn bộ dữ liệu (phòng, dịch vụ, số khách, người liên hệ) và truyền xuống các khối con,
 *      để khối thanh toán luôn tính tiền đúng với những gì khách đang chọn.
 *   3. BookingRoomList: đổi ngày từng phòng, thêm/bớt phòng (kiểm tra trùng lịch qua useRoomSchedules).
 *   4. BookingExtraServices: chọn dịch vụ bổ sung.
 *   5. BookingPaymentSummary: báo giá từ backend, áp voucher, bấm thanh toán -> tạo đơn PENDING -> /payment/:id.
 */
const BookingPage = () => {
    const user = useCurrentUser();
    // Phòng đến từ nút Đặt ngay hoặc từ giỏ hàng
    const selectedRooms = useLocation().state?.rooms ?? [];

    // Giữ ở trang cha để phần thanh toán tính tiền từ đúng dữ liệu khách đang chọn
    const [rooms, setRooms] = useState(selectedRooms);
    // Tải lịch các phòng đang chọn để kiểm tra trùng ngày
    useRoomSchedules(rooms);
    const [services, setServices] = useState([]);
    const [amountOfPeople, setAmountOfPeople] = useState('1');
    const [contact, setContact] = useState({
        fullName: getDisplayName(user),
        phone: user.phone ?? '',
        email: user.email ?? '',
    });

    return (
        <div className="booking-page">
            <Navbar />

            <main className="booking-main-container">
                {/* Tiêu đề trang */}
                <div className="booking-page-header">
                    <span className="booking-kicker">ĐẶT PHÒNG</span>
                    <h1 className="booking-title">Hoàn tất thông tin đặt phòng</h1>
                    <p className="booking-subtitle">
                        Kiểm tra lại lịch lưu trú, số lượng phòng, thông tin liên hệ và dịch vụ bổ sung trước khi thanh toán.
                    </p>
                </div>

                {/* Các khối thông tin */}
                <BookingContactInfo
                    contact={contact}
                    setContact={setContact}
                    amountOfPeople={amountOfPeople}
                    setAmountOfPeople={setAmountOfPeople}
                />
                <BookingRoomList rooms={rooms} setRooms={setRooms} />
                <BookingExtraServices services={services} setServices={setServices} />
                <BookingPaymentSummary
                    rooms={rooms}
                    services={services}
                    contact={contact}
                    amountOfPeople={amountOfPeople}
                />
            </main>
        </div>
    );
};

export default BookingPage;
