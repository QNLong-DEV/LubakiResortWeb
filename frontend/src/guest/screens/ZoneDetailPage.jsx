import React, { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import LandingFooter from '../components/LandingFooter';
import { api, API_URL } from '../api/client';
import { findZone } from '../data/zones';
import '../styles/ZoneDetailPage.css';

const resolveZoneImg = (url) => {
    if (!url) return '';
    try {
        return new URL(url, API_URL).href;
    } catch {
        return url;
    }
};

const ZoneDetailPage = () => {
    const { id } = useParams();
    const fallbackZone = findZone(id);
    const [zone, setZone] = useState(fallbackZone);
    const [imageIndex, setImageIndex] = useState(0);

    useEffect(() => {
        setZone(fallbackZone);
        setImageIndex(0);
        api.get(`/zones/${id}`)
            .then(({ data }) => {
                if (data?.id) {
                    setZone({
                        ...fallbackZone,
                        ...data,
                        images: data.images?.length ? data.images.map(resolveZoneImg) : (fallbackZone?.images || []),
                        amenities: data.amenities?.length ? data.amenities : (fallbackZone?.amenities || []),
                    });
                }
            })
            .catch(() => {});
    }, [id]);

    // Khu Lưu Trú không có trang riêng, xem ở trang danh sách phòng
    if (!zone?.badge) {
        return <Navigate to="/rooms" replace />;
    }

    const position = (value) => String(value).padStart(2, '0');

    return (
        <div className="zone-detail-page">
            <Navbar />

            <main className="zone-detail-container">
                {/* Thanh điều hướng quay lại bản đồ */}
                <div className="zone-breadcrumb">
                    <Link to="/home#area" className="zone-back-link">
                        <span aria-hidden="true">←</span> Quay lại bản đồ
                    </Link>
                    <div className="zone-breadcrumb-path">
                        <span>Khu vực & tiện ích</span> / <strong>{zone.zoneName}</strong>
                    </div>
                </div>

                <div className="zone-detail-grid">
                    <article className="zone-main-card">
                        <div className="zone-hero">
                            <img src={zone.images[imageIndex]} alt={zone.zoneName} />
                            <span className="zone-badge">{zone.badge}</span>
                            <div className="zone-hero-text">
                                <h1 className="zone-title">{zone.zoneName}</h1>
                                <p>{zone.subtitle}</p>
                            </div>
                        </div>

                        <div className="zone-gallery-bar">
                            <div className="zone-thumbs">
                                {zone.images.map((image, index) => (
                                    <button
                                        key={image}
                                        type="button"
                                        className={`zone-thumb ${index === imageIndex ? 'active' : ''}`}
                                        aria-label={`Xem ảnh ${index + 1}`}
                                        aria-pressed={index === imageIndex}
                                        onClick={() => setImageIndex(index)}
                                    >
                                        <img src={image} alt="" />
                                    </button>
                                ))}
                            </div>
                            <div className="zone-gallery-info">
                                <strong>{position(imageIndex + 1)} / {position(zone.images.length)}</strong>
                                <span>{zone.galleryCaption}</span>
                            </div>
                        </div>

                        <div className="zone-overview">
                            <h2 className="zone-section-title">Tổng quan khu vực & trải nghiệm</h2>
                            <p>{zone.zoneDescription}</p>

                            <h3 className="zone-amenity-label">Tiện nghi & đặc quyền đi kèm</h3>
                            <ul className="zone-amenities">
                                {zone.amenities.map((amenity) => (
                                    <li key={amenity}>
                                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2" aria-hidden="true">
                                            <circle cx="12" cy="12" r="10" />
                                            <polyline points="8 12 11 15 16 9" />
                                        </svg>
                                        <span>{amenity}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </article>

                    <aside className="zone-side-card">
                        <span className="zone-side-kicker">{zone.zoneName}</span>
                        <h2 className="zone-section-title">Thông tin vận hành</h2>

                        <div className="zone-info-box">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="1.8" aria-hidden="true">
                                <circle cx="12" cy="13" r="8" />
                                <path d="M12 9v4l2 2" />
                            </svg>
                            <div>
                                <span>Giờ phục vụ</span>
                                <strong>{zone.serviceHours}</strong>
                                <small>Hằng ngày</small>
                            </div>
                        </div>

                        <div className="zone-info-box">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="1.8" aria-hidden="true">
                                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                <circle cx="9" cy="7" r="4" />
                                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                            </svg>
                            <div>
                                <span>Sức chứa phục vụ</span>
                                <strong>{zone.capacityInfo}</strong>
                            </div>
                        </div>

                        <div className="zone-free-note">
                            <strong>Miễn phí cho khách lưu trú</strong>
                            <p>Tất cả khách lưu trú tại Lubaki Resort đều được quyền truy cập và trải nghiệm khu vực này hoàn toàn miễn phí.</p>
                        </div>

                        <Link to="/rooms" className="zone-book-btn">Đặt phòng ngay</Link>
                    </aside>
                </div>
            </main>

            <LandingFooter />
        </div>
    );
};

export default ZoneDetailPage;
