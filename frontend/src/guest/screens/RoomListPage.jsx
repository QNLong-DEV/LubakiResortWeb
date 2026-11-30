import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import RoomBanner, { floorsData } from '../components/RoomBanner';
import RoomFilter from '../components/RoomFilter';
import RoomGrid from '../components/RoomGrid';
import LandingFooter from '../components/LandingFooter';
import Navbar from '../components/Navbar';
import '../styles/RoomListPage.css';

/*
 * DANH SÁCH PHÒNG (/rooms) - UC03, UC04
 * Luồng:
 *   1. Tầng đang xem nằm trên URL (?floor=Tầng 2) để tải lại trang vẫn đúng tầng.
 *   2. RoomBanner: mô hình tòa nhà 3D, bấm tầng để đổi tầng.
 *   3. RoomFilter (thu gọn, mở bằng nút): lọc theo ngày, số khách, loại phòng, giá -> lưu vào filters.
 *   4. RoomGrid: hiện phòng của tầng đang chọn, áp dụng filters.
 */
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
    // Bộ tìm kiếm & lọc mặc định thu gọn, mở bằng nút icon cạnh "Quay lại bản đồ"
    const [filterOpen, setFilterOpen] = useState(false);

    // Áp dụng xong thì thu bộ lọc lại để khách thấy ngay tòa nhà và danh sách phòng
    const handleApplyFilters = (next) => {
        setFilters(next);
        setFilterOpen(false);
    };

    return (
        <div className="room-list-page">
            <Navbar />
            <RoomBanner
                selectedFloor={selectedFloor}
                setSelectedFloor={setSelectedFloor}
                filters={filters}
                filterOpen={filterOpen}
                onToggleFilter={() => setFilterOpen((open) => !open)}
            />
            <main className="room-list-main">
                {/* Chỉ ẩn chứ không bỏ khỏi trang, để giữ các giá trị khách đã nhập */}
                <div id="room-filter-panel" hidden={!filterOpen}>
                    <RoomFilter
                        onApply={handleApplyFilters}
                        onReset={() => setFilters(null)}
                        isApplied={filters !== null}
                    />
                </div>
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
