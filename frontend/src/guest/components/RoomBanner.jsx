import React from 'react';
import '../styles/RoomBanner.css';

const floorsData = [
    { id: 'Tất cả', name: 'MỞ RỘNG', desc: 'Xem toàn bộ phòng', icon: '🏢' },
    { id: 'Tầng 4', name: 'Tầng 4', desc: 'Penthouse & Suite Cao Cấp (2 phòng)', icon: '🛏️' },
    { id: 'Tầng 3', name: 'Tầng 3', desc: 'Phòng Deluxe Ocean View (4 phòng)', icon: '🛏️' },
    { id: 'Tầng 2', name: 'Tầng 2', desc: 'Phòng Superior Pool/Garden (4 phòng)', icon: '🛏️' },
    { id: 'Tầng 1', name: 'Tầng 1', desc: 'Phòng Standard & Garden (4 phòng)', icon: '🛏️' },
    { id: 'Lối Vào', name: 'Lối Vào', desc: 'Sảnh Chính & Lễ Tân (Không gian chung)', icon: '🚪' },
];

const RoomBanner = ({ selectedFloor, setSelectedFloor }) => {
    return (
        <section className="room-banner-section">
            {/* Hình nền tòa nhà */}
            <div className="building-hero">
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

            {/* Thanh chọn tầng */}
            <div className="floor-selector-bar">
                <div className="floor-selector-container">
                    <p className="floor-selector-label">
                        CHỌN TẦNG ĐỂ KHÁM PHÁ CẤU TRÚC & DANH SÁCH PHÒNG:
                    </p>
                    <div className="floor-buttons-grid">
                        {floorsData.map((floor) => (
                            <div
                                key={floor.id}
                                className={`floor-item ${selectedFloor === floor.id ? 'active' : ''}`}
                                onClick={() => setSelectedFloor(floor.id)}
                            >
                                <span className="floor-icon">{floor.icon}</span>
                                <div className="floor-info">
                                    <h4>{floor.name}</h4>
                                    <p>{floor.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Thanh điều hướng quay lại bản đồ */}
            <div className="breadcrumb-wrapper">
                <div className="breadcrumb-bar">
                    <a href="#map" className="back-to-map">
                        <span>←</span> Quay lại bản đồ
                    </a>
                    <div className="breadcrumb-path">
                        <span>Khu vực & Kiến trúc</span> / <strong>Tòa nhà chính</strong>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default RoomBanner;