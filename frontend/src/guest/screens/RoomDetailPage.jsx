import React from 'react';
import Navbar from '../components/Navbar';
import RoomDetailInfo from '../components/RoomDetailInfo';
import RoomDetailGallery from '../components/RoomDetailGallery';
import RoomDetailReviews from '../components/RoomDetailReviews';
import LandingFooter from '../components/LandingFooter';
import '../styles/RoomDetailPage.css';

const RoomDetailPage = () => {
    return (
        <div className="room-detail-page">
            <Navbar />
            <main className="room-detail-container">
                <RoomDetailInfo />
                <RoomDetailGallery />
                <RoomDetailReviews />
            </main>
            <LandingFooter />
        </div>
    );
};

export default RoomDetailPage;