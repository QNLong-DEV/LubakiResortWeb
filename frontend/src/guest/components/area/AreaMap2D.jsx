import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ZonePillContent, areaZones } from './areaZones';

const MIN_ZOOM = 60;
const MAX_ZOOM = 150;
const ZOOM_STEP = 10;

const icon = (paths) => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {paths}
    </svg>
);

// Sơ đồ phẳng: các phân khu là Link đặt theo % (LandingArea.css).
// Dùng khi thiết bị không chạy được 3D, màn hình hẹp, đang tải bản 3D, hoặc khách chọn xem 2D.
const AreaMap2D = () => {
    const [zoom, setZoom] = useState(100);

    const changeZoom = (step) => {
        setZoom((prev) => Math.min(Math.max(prev + step, MIN_ZOOM), MAX_ZOOM));
    };

    return (
        <div className="area-map-canvas">
            <div className="area-map-stage" style={{ transform: `scale(${zoom / 100})` }}>
                {areaZones.map((zone) => (
                    <Link key={zone.key} to={zone.to} className={`map-node node-${zone.key}`}>
                        <span className="map-pill">
                            <ZonePillContent zone={zone} />
                        </span>
                    </Link>
                ))}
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
    );
};

export default AreaMap2D;
