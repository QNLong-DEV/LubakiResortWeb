import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/LandingArea.css';

const MIN_ZOOM = 60;
const MAX_ZOOM = 150;
const ZOOM_STEP = 10;

const icon = (paths) => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {paths}
    </svg>
);

// Vị trí từng phân khu nằm trong LandingArea.css, theo sơ đồ thiết kế
const zoneNodes = [
    {
        key: 'parking',
        to: '/area/8',
        label: 'Bãi Đỗ Xe & Dịch Vụ Valet Parking',
        tone: 'blue',
        icon: icon(
            <>
                <path d="M5 17h14l-1.5-6.5A2 2 0 0 0 15.6 9H8.4a2 2 0 0 0-1.9 1.5L5 17Z" />
                <circle cx="8" cy="17" r="1.5" />
                <circle cx="16" cy="17" r="1.5" />
            </>
        ),
    },
    {
        key: 'restaurant',
        to: '/area/6',
        label: 'Nhà Hàng Pearl Fine Dining',
        tone: 'gold',
        icon: icon(
            <>
                <path d="M4 3v7a3 3 0 0 0 6 0V3" />
                <path d="M7 3v18" />
                <path d="M20 15V3a4 4 0 0 0-4 4v5a3 3 0 0 0 3 3h1Zm0 0v6" />
            </>
        ),
    },
    {
        key: 'pool',
        to: '/area/3',
        label: 'Hồ Bơi Vô Cực Horizon',
        tone: 'teal',
        icon: icon(
            <>
                <path d="M3 8c2 0 2-1.5 4.5-1.5S10 8 12 8s2-1.5 4.5-1.5S19 8 21 8" />
                <path d="M3 13c2 0 2-1.5 4.5-1.5S10 13 12 13s2-1.5 4.5-1.5S19 13 21 13" />
                <path d="M3 18c2 0 2-1.5 4.5-1.5S10 18 12 18s2-1.5 4.5-1.5S19 18 21 18" />
            </>
        ),
    },
    {
        key: 'spa',
        to: '/area/5',
        label: 'Lotus Spa & Fitness Center',
        tone: 'green',
        icon: icon(
            <path d="M12 21c-5 0-9-3-9-8 3 0 5 1 6 3-1-4 0-8 3-11 3 3 4 7 3 11 1-2 3-3 6-3 0 5-4 8-9 8Z" />
        ),
    },
    {
        key: 'sport',
        to: '/area/7',
        label: 'Khu Thể Thao',
        tone: 'gold',
        icon: icon(
            <>
                <path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" />
                <path d="M7 6H4v2a3 3 0 0 0 3 3" />
                <path d="M17 6h3v2a3 3 0 0 1-3 3" />
                <path d="M12 14v4" />
                <path d="M8 20h8" />
            </>
        ),
    },
    {
        key: 'beach',
        to: '/area/4',
        label: 'Aura Beach Club & Private Beach',
        tone: 'gold',
        icon: icon(
            <>
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5" />
            </>
        ),
    },
];

const LandingArea = () => {
    const [zoom, setZoom] = useState(100);

    const changeZoom = (step) => {
        setZoom((prev) => Math.min(Math.max(prev + step, MIN_ZOOM), MAX_ZOOM));
    };

    return (
        <section className="landing-area">
            <div className="area-banner" id="area">
                <h2 className="area-title serif-title">Khu Vực</h2>
            </div>

            <div className="area-map-canvas">
                <div className="area-map-stage" style={{ transform: `scale(${zoom / 100})` }}>
                    {zoneNodes.map((node) => (
                        <Link key={node.key} to={node.to} className={`map-node node-${node.key}`}>
                            <span className="map-pill">
                                <span className={`map-pill-icon tone-${node.tone}`}>{node.icon}</span>
                                <span className="map-pill-label">{node.label}</span>
                                <span className="map-pill-arrow" aria-hidden="true">›</span>
                            </span>
                        </Link>
                    ))}

                    <Link to="/rooms" className="map-node node-residence">
                        <span className="map-pill">
                            <span className="map-pill-icon tone-gold">
                                {icon(
                                    <>
                                        <rect x="5" y="3" width="14" height="18" rx="1" />
                                        <path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-5h4v5" />
                                    </>
                                )}
                            </span>
                            <span className="map-pill-label">Khu Lưu Trú</span>
                            <span className="map-pill-badge">5 TẦNG</span>
                            <span className="map-pill-arrow" aria-hidden="true">›</span>
                        </span>
                    </Link>
                </div>

                <div className="area-zoom-bar">
                    <button type="button" aria-label="Phóng to sơ đồ" disabled={zoom >= MAX_ZOOM} onClick={() => changeZoom(ZOOM_STEP)}>
                        {icon(
                            <>
                                <circle cx="11" cy="11" r="7" />
                                <path d="M21 21l-4.3-4.3M11 8v6M8 11h6" />
                            </>
                        )}
                    </button>
                    <button type="button" aria-label="Thu nhỏ sơ đồ" disabled={zoom <= MIN_ZOOM} onClick={() => changeZoom(-ZOOM_STEP)}>
                        {icon(
                            <>
                                <circle cx="11" cy="11" r="7" />
                                <path d="M21 21l-4.3-4.3M8 11h6" />
                            </>
                        )}
                    </button>
                    <button type="button" aria-label="Đặt lại mức zoom" onClick={() => setZoom(100)}>
                        {icon(
                            <>
                                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                                <path d="M3 3v5h5" />
                            </>
                        )}
                    </button>
                    <span className="area-zoom-value">ZOOM: {zoom}%</span>
                </div>
            </div>
        </section>
    );
};

export default LandingArea;
