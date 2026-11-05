import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import OrderRoomSection from '../components/OrderRoomSection';
import OrderCostSection from '../components/OrderCostSection';
import OrderActionFooter from '../components/OrderActionFooter';
import OrderActionModal from '../components/OrderActionModal';
import '../styles/BookingDetailPage.css';

const roomItemsData = [
    {
        id: 'LUB-2024-014',
        name: 'Villa Biển 2 Phòng Ngủ',
        stayPeriod: '12/10/2024 - 15/10/2024',
        guests: '4 khách',
        totalCost: '12.500.000đ',
    },
    {
        id: 'LUB-2024-015',
        name: 'Phòng Deluxe Mountain View',
        stayPeriod: '25/11/2024 - 28/11/2024',
        guests: '2 khách',
        totalCost: '6.800.000đ',
    },
];

const BookingDetailPage = () => {
    const [activeModal, setActiveModal] = useState(null); // 'review' | 'cancel' | 'edit' | null
    const [selectedRoom, setSelectedRoom] = useState(null);

    const handleOpenReview = (room) => {
        setSelectedRoom(room);
        setActiveModal('review');
    };

    const handleCloseModal = () => {
        setActiveModal(null);
        setSelectedRoom(null);
    };

    return (
        <div className="booking-detail-page">
            <Navbar />

            <main className="booking-detail-container">
                {/* Tiêu đề trang */}
                <header className="booking-detail-header">
                    <h1 className="booking-detail-title">
                        Chi tiết đơn đặt phòng LUB-2023-001
                    </h1>
                    <p className="booking-detail-subtitle">
                        Xem chi tiết hóa đơn đặt phòng của bạn
                    </p>
                </header>

                {/* 1. Các loại phòng */}
                <OrderRoomSection
                    rooms={roomItemsData}
                    onOpenReview={handleOpenReview}
                />

                {/* 2. Chi tiết dịch vụ */}
                <OrderCostSection
                    title="Chi tiết dịch vụ"
                    searchPlaceholder="Tìm kiếm dịch vụ..."
                    showSearch={true}
                    items={roomItemsData}
                />

                {/* 3. Chi tiết phát sinh */}
                <OrderCostSection
                    title="Chi tiết phát sinh"
                    searchPlaceholder="Tìm kiếm chi phí phát sinh..."
                    showSearch={true}
                    items={roomItemsData}
                />

                {/* 4. Tổng kết hóa đơn */}
                <OrderCostSection
                    title="Tổng kết hóa đơn"
                    showSearch={false}
                    items={roomItemsData}
                />

                {/* Cụm 3 nút hành động dưới cùng */}
                <OrderActionFooter
                    onEditOrder={() => setActiveModal('edit')}
                    onCancelOrder={() => setActiveModal('cancel')}
                />
            </main>

            {/* Popup tương tác khi bấm nút */}
            <OrderActionModal
                modalType={activeModal}
                room={selectedRoom}
                orderCode="LUB-2023-001"
                onClose={handleCloseModal}
            />
        </div>
    );
};

export default BookingDetailPage;