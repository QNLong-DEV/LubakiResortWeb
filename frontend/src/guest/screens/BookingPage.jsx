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
