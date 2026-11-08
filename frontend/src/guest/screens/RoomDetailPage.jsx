import React from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import RoomDetailInfo from '../components/RoomDetailInfo';
import RoomDetailGallery from '../components/RoomDetailGallery';
import RoomDetailReviews from '../components/RoomDetailReviews';
import LandingFooter from '../components/LandingFooter';
import { useRoom } from '../hooks/useRooms';
import '../styles/RoomDetailPage.css';

const RoomDetailPage = () => {
    const { id } = useParams();
    const { room, loading, error } = useRoom(id);

    const renderContent = () => {
        if (room) {
            return (
                <>
                    <RoomDetailInfo room={room} />
                    <RoomDetailGallery room={room} />
                    <RoomDetailReviews roomCode={room.code} />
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
