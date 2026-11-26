import React, { Suspense, lazy, useState } from 'react';
import { Link } from 'react-router-dom';
import { useRooms } from '../hooks/useRooms';
import AreaMapErrorBoundary from './area/AreaMapErrorBoundary';
import { TOWER_MODE_KEY, useAreaMapMode } from './area/useAreaMapMode';
import '../styles/RoomBanner.css';
import '../styles/AreaMap3D.css';
import '../styles/RoomTower3D.css';

// Tòa nhà 3D tách chunk riêng (dùng chung three.js với bản đồ Khu Vực)
const RoomTower3D = lazy(() => import('./tower/RoomTower3D'));

const bedIcon = (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 18v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6" />
        <path d="M3 15h18" />
        <path d="M6 10V7a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" />
        <path d="M12 10V7a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" />
    </svg>
);

const skyBarIcon = (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        <path d="M18.4 6.6a9 9 0 1 1-12.8 0" />
        <path d="M12 2v8" />
    </svg>
);

const entranceIcon = (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m6 9 6 6 6-6" />
    </svg>
);

// floorId khớp với Floors trong database, sắp xếp từ tầng cao xuống theo thiết kế.
// hasRooms: tầng có phòng nghỉ, số phòng được đếm từ API thay vì viết cứng
export const floorsData = [
    { id: 'Sky Bar', floorId: 6, name: 'SKY BAR', desc: 'Không gian chung', icon: skyBarIcon },
    { id: 'Tầng 4', floorId: 5, name: 'Tầng 4', desc: 'Phòng President', hasRooms: true, icon: bedIcon },
    { id: 'Tầng 3', floorId: 4, name: 'Tầng 3', desc: 'Phòng Luxury', hasRooms: true, icon: bedIcon },
    { id: 'Tầng 2', floorId: 3, name: 'Tầng 2', desc: 'Phòng VIP', hasRooms: true, icon: bedIcon },
    { id: 'Tầng 1', floorId: 2, name: 'Tầng 1', desc: 'Phòng Standard', hasRooms: true, icon: bedIcon },
    { id: 'Lối Vào', floorId: 1, name: 'Lối Vào', desc: 'Main Entrance & Lobby', count: 'Không gian chung', icon: entranceIcon },
];

// filterOpen / onToggleFilter: bộ lọc phòng thu gọn thành nút icon cạnh "Quay lại bản đồ"
const RoomBanner = ({ selectedFloor, setSelectedFloor, filters = null, filterOpen = false, onToggleFilter }) => {
    const filterActive = filters !== null;
    const { rooms, loading } = useRooms();
    // Lựa chọn 2D/3D riêng của trang /rooms (không ảnh hưởng bản đồ trang chủ)
    const { mode, setMode, available, reducedMotion } = useAreaMapMode(TOWER_MODE_KEY);
    const [failed3D, setFailed3D] = useState(false);
    const can3D = available && !failed3D;
    const show3D = can3D && mode === '3d';
    const countLabel = (floor) => {
        if (!floor.hasRooms) return floor.count;
        if (loading) return 'Đang tải...';
        return `${rooms.filter((room) => room.floorId === floor.floorId).length} phòng`;
    };

    return (
        <section className="room-banner-section">
            {/* Hình nền tòa nhà */}
            <div className={`building-hero${show3D ? ' has-tower-3d' : ''}`}>
                {/* Nút chuyển 2D / 3D: chỉ hiện khi thiết bị chạy được 3D */}
                {can3D && (
                    <div className="area-mode-toggle is-hero" role="group" aria-label="Chế độ xem tòa nhà">
                        <button type="button" aria-pressed={mode === '2d'} onClick={() => setMode('2d')}>
                            2D
                        </button>
                        <button type="button" aria-pressed={mode === '3d'} onClick={() => setMode('3d')}>
                            3D
                        </button>
                    </div>
                )}
                {/* Mô hình 3D bên phải; lỗi thì quay về ảnh nền như cũ */}
                {show3D && (
                    <div className="building-hero-3d">
                        <AreaMapErrorBoundary fallback={null} onError={() => setFailed3D(true)}>
                            <Suspense fallback={null}>
                                <RoomTower3D
                                    floors={floorsData}
                                    selectedFloor={selectedFloor}
                                    setSelectedFloor={setSelectedFloor}
                                    filters={filters}
                                    reducedMotion={reducedMotion}
                                    onPerformanceFallback={() => setFailed3D(true)}
                                />
                            </Suspense>
                        </AreaMapErrorBoundary>
                    </div>
                )}
                <div className="building-hero-overlay">
                    <div className="building-hero-content">
                        <span className="building-badge">TÒA NHÀ CHÍNH 5 TẦNG</span>
                        <h1 className="building-title serif-font">
                            Tòa Nhà Chính Grand Tower
                        </h1>
                        <p className="building-desc">
                            Tòa nhà kiến trúc Địa Trung Hải hiện đại gồm 5 tầng phòng nghỉ từ
                            Standard đến Presidential Penthouse. Nơi hội tụ tinh hoa thiết kế
                            sang trọng với góc nhìn trực diện biển Bãi Dài trọn vẹn.
                        </p>
                    </div>
                </div>
            </div>

            {/* Thanh chọn tầng 2D: chỉ hiện khi không có tòa nhà 3D (3D lỗi, màn hình hẹp,
                máy không hỗ trợ WebGL hoặc khách chọn xem 2D). Khi có 3D thì nhãn tầng trên tòa nhà
                đã là nút bấm nên không cần thanh này. */}
            {!show3D && (
                <div className="floor-selector-bar">
                    <div className="floor-selector-container">
                        <p className="floor-selector-label">
                            CHỌN TẦNG ĐỂ KHÁM PHÁ CẤU TRÚC & DANH SÁCH PHÒNG:
                        </p>
                        <div className="floor-buttons-grid">
                            {floorsData.map((floor) => (
                                <button
                                    key={floor.id}
                                    type="button"
                                    className={`floor-item ${selectedFloor === floor.id ? 'active' : ''}`}
                                    aria-pressed={selectedFloor === floor.id}
                                    onClick={() => setSelectedFloor(floor.id)}
                                >
                                    <span className="floor-icon">{floor.icon}</span>
                                    <span className="floor-info">
                                        <span className="floor-name">{floor.name}</span>
                                        <span className="floor-desc">{floor.desc}</span>
                                        {countLabel(floor) && <span className="floor-desc">{countLabel(floor)}</span>}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Thanh điều hướng quay lại bản đồ, kèm nút mở bộ tìm kiếm & lọc phòng */}
            <div className="breadcrumb-wrapper">
                <div className="breadcrumb-bar">
                    <Link to="/home#area" className="back-to-map">
                        <span className="back-to-map-icon">↩</span> Quay lại bản đồ
                    </Link>
                    <div className="breadcrumb-path">
                        <span>Khu vực & tiện ích</span> / <strong>Tòa nhà chính</strong>
                    </div>
                </div>
                {onToggleFilter && (
                    <button
                        type="button"
                        className={`filter-toggle-btn${filterOpen ? ' is-open' : ''}`}
                        aria-expanded={filterOpen}
                        aria-controls="room-filter-panel"
                        aria-label={filterOpen ? 'Đóng bộ lọc phòng' : 'Mở bộ tìm kiếm và lọc phòng'}
                        title={filterActive ? 'Đang lọc phòng' : 'Tìm kiếm & lọc phòng'}
                        onClick={onToggleFilter}
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M3 5h18l-7 8.5V19l-4 2v-7.5L3 5Z" />
                        </svg>
                        {filterActive && <span className="filter-toggle-dot" aria-hidden="true" />}
                    </button>
                )}
            </div>
        </section>
    );
};

export default RoomBanner;
