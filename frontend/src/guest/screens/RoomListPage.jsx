import React, { useState } from 'react';
import RoomBanner from '../components/RoomBanner';
import RoomFilter from '../components/RoomFilter';
import RoomGrid from '../components/RoomGrid';
import LandingFooter from '../components/LandingFooter';
import Navbar from '../components/Navbar';
import '../styles/RoomListPage.css';

const RoomListPage = () => {
    const [selectedFloor, setSelectedFloor] = useState('Tầng 1');

    return (
        <div className="room-list-page">
            <Navbar />
            <RoomBanner
                selectedFloor={selectedFloor}
                setSelectedFloor={setSelectedFloor}
            />
            <main className="room-list-main">
                <RoomFilter />
                <RoomGrid selectedFloor={selectedFloor} />
            </main>
            <LandingFooter />
        </div>
    );
};

export default RoomListPage;