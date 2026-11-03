import React from 'react';
import '../styles/LandingArea.css';

const LandingArea = () => {
    return (
        <section className="landing-area" >
            <div className="area-banner" id="area">
                <h2 className="area-title serif-title">Khu Vực</h2>
            </div>

            <div className="area-map-canvas">
                <div className="map-node node-top">
                    <span>Bãi Biển & Hồ Bơi Vô Cực</span>
                </div>

                <div className="map-middle-row">
                    <div className="map-col-side">
                        <div className="map-node"><span>Khu Villa Hướng Biển</span></div>
                        <div className="map-node"><span>Spa & Khu Thiền Định</span></div>
                    </div>

                    <div className="map-node node-center">
                        <span>Sảnh Chính Lubaki</span>
                    </div>

                    <div className="map-col-side">
                        <div className="map-node"><span>Nhà Hàng & Sky Bar</span></div>
                        <div className="map-node"><span>Phòng Gym & Thể Thao</span></div>
                    </div>
                </div>

                <div className="map-node node-bottom">
                    <span>Cổng Chính & Bãi Đỗ Xe</span>
                </div>

                <span className="map-badge">Sơ đồ tổng quan</span>
            </div>
        </section>
    );
};

export default LandingArea;