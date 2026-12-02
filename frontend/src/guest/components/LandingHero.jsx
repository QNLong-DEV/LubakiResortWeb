import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, API_URL } from '../api/client';
import '../styles/LandingHero.css';

// Câu giới thiệu chạy lần lượt trên banner (cả khi có video lẫn khi dùng slideshow ảnh)
const heroSlides = [
    {
        image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1400&q=80',
        subtitle: 'THE ART OF RELAXATION',
        title: 'Lubaki',
        desc: 'NƠI BÌNH YÊN CHẠM ĐẾN TÂM HỒN BẠN',
    },
    {
        image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1400&q=80',
        subtitle: 'LUXURY & SERENITY',
        title: 'Lubaki',
        desc: 'TRẢI NGHIỆM KỲ NGHỈ DƯỠNG ĐẲNG CẤP 5 SAO',
    },
    {
        image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1400&q=80',
        subtitle: 'OCEANFRONT PARADISE',
        title: 'Lubaki',
        desc: 'ĐÁNH THỨC MỌI GIÁC QUAN GIỮA THIÊN NHIÊN KỲ VĨ',
    },
];

// Video intro dựng từ ảnh resort (public/videos), xem make_intro.py
const INTRO_VIDEO = {
    webm: '/videos/intro.webm',
    mp4: '/videos/intro.mp4',
    poster: '/videos/intro-poster.jpg',
};
const SLIDE_MS = 5000;

/*
 * Không phát video khi khách bật "giảm chuyển động" trong hệ điều hành hoặc bật chế độ tiết kiệm dữ liệu;
 * khi đó (hoặc video lỗi) banner dùng slideshow ảnh như trước.
 */
const shouldUseVideo = () => {
    if (typeof window === 'undefined') return false;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const saveData = navigator.connection?.saveData;
    if (reducedMotion || saveData) {
        // Ghi lý do để dễ kiểm tra khi thấy banner vẫn là ảnh
        console.info('[Banner] Không phát video intro vì', reducedMotion ? 'máy đang bật giảm chuyển động (prefers-reduced-motion).' : 'trình duyệt bật tiết kiệm dữ liệu.');
        return false;
    }
    return true;
};

const PauseIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <rect x="6" y="5" width="4" height="14" rx="1" />
        <rect x="14" y="5" width="4" height="14" rx="1" />
    </svg>
);

const PlayIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" />
    </svg>
);

const LandingHero = () => {
    const [slides, setSlides] = useState(heroSlides);
    const [currentSlide, setCurrentSlide] = useState(0);
    const [useVideo, setUseVideo] = useState(shouldUseVideo);
    const [userPaused, setUserPaused] = useState(false);
    const videoRef = useRef(null);
    const cardRef = useRef(null);

    // Tải thêm banner khuyến mãi thật từ backend (nếu có) ghép vào slideshow trang chủ
    useEffect(() => {
        api.get('/banners')
            .then(({ data }) => {
                if (!Array.isArray(data)) return;
                const realBanners = data
                    .filter((b) => b.imgUrl && !String(b.imgUrl).includes('example.com'))
                    .map((b) => ({
                        image: new URL(b.imgUrl, API_URL).href,
                        subtitle: b.voucherCode ? `ƯU ĐÃI ${b.voucherCode}` : 'ƯU ĐÃI ĐẶC BIỆT',
                        title: 'Lubaki',
                        desc: b.discountPercent ? `GIẢM NGAY ${b.discountPercent}% KHI ĐẶT PHÒNG TRỰC TUYẾN` : 'TRẢI NGHIỆM KỲ NGHỈ ĐẲNG CẤP 5 SAO',
                    }));
                if (realBanners.length > 0) {
                    setSlides([...realBanners, ...heroSlides]);
                }
            })
            .catch(() => {});
    }, []);

    // Đổi câu giới thiệu (và ảnh nền khi không có video) mỗi 5 giây
    useEffect(() => {
        const slideInterval = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % slides.length);
        }, SLIDE_MS);
        // Xóa bộ đếm khi người dùng tự bấm chuyển hoặc khi rời trang
        return () => clearInterval(slideInterval);
    }, [currentSlide, slides.length]);

    // Trình duyệt chỉ cho tự phát video đã tắt tiếng. React không ghi thuộc tính muted vào thẻ <video>
    // lúc tải trang, nên ép tắt tiếng bằng code rồi mới gọi play(). Vẫn bị chặn thì hiện nút ▶ để khách tự bấm.
    useEffect(() => {
        const video = videoRef.current;
        if (!useVideo || !video) return;
        video.muted = true;
        video.defaultMuted = true;
        video.setAttribute('muted', '');
        video.play().catch((error) => {
            if (error?.name === 'NotAllowedError') setUserPaused(true);
        });
    }, [useVideo]);

    // Tạm dừng video khi banner ra khỏi màn hình (đỡ tốn máy), phát lại khi cuộn về (trừ khi khách tự dừng)
    useEffect(() => {
        const video = videoRef.current;
        const card = cardRef.current;
        if (!useVideo || !video || !card || !('IntersectionObserver' in window)) return undefined;

        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting && !userPaused) {
                video.play().catch(() => {});
            } else {
                video.pause();
            }
        }, { threshold: 0.25 });
        observer.observe(card);
        return () => observer.disconnect();
    }, [useVideo, userPaused]);

    const togglePause = () => {
        const video = videoRef.current;
        if (!video) return;
        if (video.paused) {
            video.play().catch(() => {});
            setUserPaused(false);
        } else {
            video.pause();
            setUserPaused(true);
        }
    };

    const slide = slides[currentSlide % slides.length] ?? heroSlides[0];

    return (
        <section className="landing-hero" id="home">
            <div
                ref={cardRef}
                className={`hero-card ${useVideo ? 'has-video' : ''}`}
                style={useVideo ? undefined : { backgroundImage: `url('${slide.image}')` }}
            >
                {useVideo && (
                    // muted + playsInline: điều kiện để trình duyệt (kể cả iPhone) cho tự phát
                    <video
                        ref={videoRef}
                        className="hero-video"
                        autoPlay
                        muted
                        loop
                        playsInline
                        preload="auto"
                        poster={INTRO_VIDEO.poster}
                        aria-hidden="true"
                        onError={() => setUseVideo(false)}
                    >
                        <source src={INTRO_VIDEO.webm} type="video/webm" />
                        <source src={INTRO_VIDEO.mp4} type="video/mp4" onError={() => setUseVideo(false)} />
                    </video>
                )}

                <div className="hero-overlay">
                    {/* key đổi theo slide để chữ hiện dần lại mỗi lần đổi câu */}
                    <div className="hero-text" key={currentSlide}>
                        <p className="hero-subtitle">{slide.subtitle}</p>
                        <h1 className="hero-title serif-title">{slide.title}</h1>
                        <p className="hero-desc">{slide.desc}</p>
                    </div>
                    <Link to="/rooms" className="hero-btn">Khám Phá</Link>
                </div>

                {useVideo && (
                    <button
                        type="button"
                        className="hero-video-toggle"
                        onClick={togglePause}
                        aria-pressed={userPaused}
                        aria-label={userPaused ? 'Phát video giới thiệu' : 'Tạm dừng video giới thiệu'}
                    >
                        {userPaused ? <PlayIcon /> : <PauseIcon />}
                    </button>
                )}
            </div>

            {/* Dots phân trang: đổi câu giới thiệu (và ảnh khi không có video) */}
            <div className="slider-dots">
                {slides.map((_, index) => (
                    <span
                        key={index}
                        className={`dot ${currentSlide === index ? 'active' : ''}`}
                        onClick={() => setCurrentSlide(index)}
                    ></span>
                ))}
            </div>
        </section>
    );
};

export default LandingHero;
