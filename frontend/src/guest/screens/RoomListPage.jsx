import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import RoomBanner, { floorsData } from '../components/RoomBanner';
import RoomFilter from '../components/RoomFilter';
import RoomGrid from '../components/RoomGrid';
import LandingFooter from '../components/LandingFooter';
import Navbar from '../components/Navbar';
import '../styles/RoomListPage.css';

const RoomListPage = () => {
    // Tầng nằm trên đường dẫn để bản đồ khu vực mở đúng khu và không mất khi tải lại trang
    const [searchParams, setSearchParams] = useSearchParams();
    const floorParam = searchParams.get('floor');
    const selectedFloor = floorsData.some((floor) => floor.id === floorParam) ? floorParam : 'Tầng 1';

    const setSelectedFloor = (floor) => {
        setSearchParams({ floor }, { replace: true });
    };

    // Bộ lọc đang áp dụng; null = chưa lọc (hiện tất cả phòng)
    const [filters, setFilters] = useState(null);

    return (
        <div className="room-list-page">
            <Navbar />
            <RoomBanner
                selectedFloor={selectedFloor}
                setSelectedFloor={setSelectedFloor}
            />
            <main className="room-list-main">
                <RoomFilter
                    onApply={setFilters}
                    onReset={() => setFilters(null)}
                    isApplied={filters !== null}
                />
                <RoomGrid
                    selectedFloor={selectedFloor}
                    setSelectedFloor={setSelectedFloor}
                    filters={filters}
                />
            </main>
            <LandingFooter />
        </div>
    );
};

export default RoomListPage;
