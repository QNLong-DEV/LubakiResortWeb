import React from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import RoomDetailInfo from '../components/RoomDetailInfo';
import RoomDetailGallery from '../components/RoomDetailGallery';
import RoomDetailReviews from '../components/RoomDetailReviews';
import LandingFooter from '../components/LandingFooter';
import { useRoom } from '../hooks/useRooms';
import '../styles/RoomDetailPage.css';

/*
 * CHI TIẾT PHÒNG (/rooms/:id) - UC05
 * Luồng: tải phòng theo id từ API -> hiện thông tin (giá, sức chứa, nút đặt/thêm giỏ),
 * bộ ảnh, và đánh giá của phòng. Phòng không tồn tại hoặc ngưng nhận khách thì báo và gợi ý quay lại danh sách.
 */
const RoomDetailPage = () => {
    const { id } = useParams();
    const { room, loading, error } = useRoom(id);

    const renderContent = () => {
        if (room) {
            return (
                <>
                    <RoomDetailInfo room={room} />
                    <RoomDetailGallery room={room} />
                    <RoomDetailReviews roomId={room.id} />
                </>
            );
        }
        if (loading) {
            return <p className="room-not-found">Đang tải thông tin phòng...</p>;
        }
        return (
            <p className="room-not-found">
                {error || 'Không tìm thấy phòng này hoặc phòng đang tạm ngưng nhận khách.'}{' '}
                <Link to="/rooms">Xem danh sách phòng</Link>
            </p>
        );
    };

    return (
        <div className="room-detail-page">
            <Navbar />
            <main className="room-detail-container">{renderContent()}</main>
            <LandingFooter />
        </div>
    );
};

export default RoomDetailPage;
