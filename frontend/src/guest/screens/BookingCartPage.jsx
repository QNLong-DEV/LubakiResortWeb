import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import CartHeaderFilter from '../components/CartHeaderFilter';
import CartStats from '../components/CartStats';
import CartTable from '../components/CartTable';
import CartSummary from '../components/CartSummary';
import { formatPrice } from '../data/services';
import { getRoomCost } from '../utils/bookingPayment';
import { clearCart, removeFromCart, useCart } from '../utils/cartStore';
import { countNights, useRoomSchedules } from '../utils/roomAvailability';
import '../styles/BookingCartPage.css';

const BookingCartPage = () => {
    const cartRooms = useCart();
    // Tải lịch các phòng trong giỏ để kiểm tra trùng ngày
    useRoomSchedules(cartRooms);
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();

    const keyword = searchTerm.toLowerCase();
    const filteredRooms = cartRooms.filter(
        (room) => room.name.toLowerCase().includes(keyword) || room.id.toLowerCase().includes(keyword)
    );

    const totalNights = cartRooms.reduce((sum, room) => sum + countNights(room.checkIn, room.checkOut), 0);
    const totalAmount = cartRooms.reduce((sum, room) => sum + getRoomCost(room), 0);

    return (
        <div className="booking-cart-page">
            <Navbar />

            <main className="booking-cart-container">
                <CartHeaderFilter
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                />

                {/* <CartStats
                    totalRooms={cartRooms.length}
                    totalNights={totalNights}
                    totalAmount={formatPrice(totalAmount)}
                /> */}

                <div className="cart-content-grid">
                    <CartTable
                        rooms={filteredRooms}
                        onRemoveRoom={(roomId) => removeFromCart([roomId])}
                    />
                    <CartSummary
                        rooms={cartRooms}
                        totalAmount={totalAmount}
                        onCheckout={() => navigate('/bookingform', { state: { rooms: cartRooms } })}
                        onClearCart={clearCart}
                    />
                </div>
            </main>
        </div>
    );
};

export default BookingCartPage;
