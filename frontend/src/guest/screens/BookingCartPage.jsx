import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import CartHeaderFilter from '../components/CartHeaderFilter';
import CartStats from '../components/CartStats';
import CartTable from '../components/CartTable';
import CartSummary from '../components/CartSummary';
import '../styles/BookingCartPage.css';

const initialCartRooms = [
    {
        id: 'LUB-2024-014',
        roomName: 'Villa Biển 2 Phòng Ngủ',
        stayPeriod: '12/10/2024 - 15/10/2024',
        guests: '4 khách',
        price: 12500000,
        priceFormatted: '12.500.000đ',
        status: 'Đang giữ phòng',
    },
    {
        id: 'LUB-2024-015',
        roomName: 'Phòng Deluxe Mountain View',
        stayPeriod: '25/11/2024 - 28/11/2024',
        guests: '2 khách',
        price: 6800000,
        priceFormatted: '6.800.000đ',
        status: 'Đang giữ phòng',
    },
];

const BookingCartPage = () => {
    const [cartRooms, setCartRooms] = useState(initialCartRooms);
    const [searchTerm, setSearchTerm] = useState('');
    const [secondsLeft, setSecondsLeft] = useState(15 * 60); // 15 phút

    // Bộ đếm ngược thời gian giữ phòng
    useEffect(() => {
        if (secondsLeft <= 0) return;
        const timer = setInterval(() => {
            setSecondsLeft((prev) => prev - 1);
        }, 1000);
        return () => clearInterval(timer);
    }, [secondsLeft]);

    const formatTime = (totalSeconds) => {
        const mins = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
        const secs = String(totalSeconds % 60).padStart(2, '0');
        return `${mins}:${secs}`;
    };

    // Lọc phòng theo tên hoặc mã đơn
    const filteredRooms = cartRooms.filter(
        (item) =>
            item.roomName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.id.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleClearCart = () => {
        setCartRooms([]);
    };

    return (
        <div className="booking-cart-page">
            <Navbar />

            <main className="booking-cart-container">
                <CartHeaderFilter
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                />

                <CartStats
                    totalRooms={cartRooms.length}
                    pendingCount={cartRooms.length}
                    timeRemaining={formatTime(secondsLeft)}
                    totalAmount="19.300.000đ"
                />

                <div className="cart-content-grid">
                    <CartTable rooms={filteredRooms} />
                    <CartSummary
                        rooms={cartRooms}
                        timeRemaining={formatTime(secondsLeft)}
                        onClearCart={handleClearCart}
                    />
                </div>
            </main>
        </div>
    );
};

export default BookingCartPage;