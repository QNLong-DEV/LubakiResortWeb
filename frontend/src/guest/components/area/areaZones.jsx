import React from 'react';
import { ZONE_LAYOUTS } from './zoneLayout';

export { MAP_DESIGN_SIZE } from './zoneLayout';

const icon = (paths) => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {paths}
    </svg>
);

// Các phân khu trên sơ đồ, dùng chung cho bản đồ 2D và 3D.
// layout: vị trí theo % của khung thiết kế (zoneLayout.js), khớp với .node-* trong LandingArea.css
export const areaZones = [
    {
        key: 'parking',
        to: '/area/8',
        label: 'Bãi Đỗ Xe & Dịch Vụ Valet Parking',
        tone: 'blue',
        layout: ZONE_LAYOUTS.parking,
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
        layout: ZONE_LAYOUTS.restaurant,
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
        layout: ZONE_LAYOUTS.pool,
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
        layout: ZONE_LAYOUTS.spa,
        icon: icon(
            <path d="M12 21c-5 0-9-3-9-8 3 0 5 1 6 3-1-4 0-8 3-11 3 3 4 7 3 11 1-2 3-3 6-3 0 5-4 8-9 8Z" />
        ),
    },
    {
        key: 'sport',
        to: '/area/7',
        label: 'Khu Thể Thao',
        tone: 'gold',
        layout: ZONE_LAYOUTS.sport,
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
        layout: ZONE_LAYOUTS.beach,
        icon: icon(
            <>
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5" />
            </>
        ),
    },
    {
        // Khu Lưu Trú không có trang khu riêng, dẫn sang danh sách phòng
        key: 'residence',
        to: '/rooms',
        label: 'Khu Lưu Trú',
        badge: '5 TẦNG',
        tone: 'gold',
        layout: ZONE_LAYOUTS.residence,
        icon: icon(
            <>
                <rect x="5" y="3" width="14" height="18" rx="1" />
                <path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-5h4v5" />
            </>
        ),
    },
];

// Nội dung viên "pill" (icon, tên khu, nhãn, mũi tên), dùng chung cho 2D và nhãn 3D.
// showBadge = false để ẩn nhãn phụ (ví dụ "5 TẦNG") - bản 3D đã thể hiện số tầng bằng mô hình
export const ZonePillContent = ({ zone, showBadge = true }) => (
    <>
        <span className={`map-pill-icon tone-${zone.tone}`}>{zone.icon}</span>
        <span className="map-pill-label">{zone.label}</span>
        {showBadge && zone.badge && <span className="map-pill-badge">{zone.badge}</span>}
        <span className="map-pill-arrow" aria-hidden="true">›</span>
    </>
);
