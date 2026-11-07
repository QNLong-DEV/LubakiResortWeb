import React from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import RoomDetailInfo from '../components/RoomDetailInfo';
import RoomDetailGallery from '../components/RoomDetailGallery';
import RoomDetailReviews from '../components/RoomDetailReviews';
import LandingFooter from '../components/LandingFooter';
import { findRoom } from '../data/rooms';
import '../styles/RoomDetailPage.css';

const RoomDetailPage = () => {
    const { id } = useParams();
    const room = findRoom(id);

    return (
        <div className="room-detail-page">
            <Navbar />
            <main className="room-detail-container">
                {room ? (
                    <>
                        <RoomDetailInfo room={room} />
                        <RoomDetailGallery room={room} />
                        <RoomDetailReviews roomCode={room.code} />
                    </>
                ) : (
                    <p className="room-not-found">
                        Không tìm thấy phòng này. <Link to="/rooms">Xem danh sách phòng</Link>
                    </p>
                )}
            </main>
            <LandingFooter />
        </div>
    );
};

export default RoomDetailPage;
