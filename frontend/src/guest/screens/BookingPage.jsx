import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import BookingContactInfo from '../components/BookingContactInfo';
import BookingRoomList from '../components/BookingRoomList';
import BookingExtraServices from '../components/BookingExtraServices';
import BookingPaymentSummary from '../components/BookingPaymentSummary';
import { servicesList } from '../data/services';
import { toBookingService } from '../utils/bookingPayment';
import { defaultStay } from '../utils/roomAvailability';
import '../styles/BookingPage.css';

const initialRooms = [
    {
        id: 'Phòng V201',
        name: 'Villa Biển 2 Phòng Ngủ',
        ...defaultStay,
        pricePerNight: 12500000,
    },
    {
        id: 'Phòng V202',
        name: 'Villa Biển 2 Phòng Ngủ',
        ...defaultStay,
        pricePerNight: 12500000,
    },
];

const initialServices = [toBookingService(servicesList[2], 4), toBookingService(servicesList[0], 1)];

const BookingPage = () => {
    // Giữ ở trang cha để phần thanh toán tính tiền từ đúng dữ liệu khách đang chọn
    const [rooms, setRooms] = useState(initialRooms);
    const [services, setServices] = useState(initialServices);
    const [contact, setContact] = useState({
        fullName: 'Nguyễn Minh',
        phone: '090 123 4567',
        email: 'nguyenminh@example.com',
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
                <BookingContactInfo contact={contact} setContact={setContact} />
                <BookingRoomList rooms={rooms} setRooms={setRooms} />
                <BookingExtraServices services={services} setServices={setServices} />
                <BookingPaymentSummary rooms={rooms} services={services} contact={contact} />
            </main>
        </div>
    );
};

export default BookingPage;
