import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../styles/LandingHero.css';

// Danh sách dữ liệu cho 3 slide tương ứng với 3 dấu chấm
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

const LandingHero = () => {
    const [currentSlide, setCurrentSlide] = useState(0);

    // Tự động chuyển slide sau mỗi 5 giây
    useEffect(() => {
        const slideInterval = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
        }, 5000);

        // Xóa bộ đếm khi người dùng tự bấm chuyển hoặc khi rời trang
        return () => clearInterval(slideInterval);
    }, [currentSlide]);

    return (
        <section className="landing-hero" id="home">
            <div
                className="hero-card"
                style={{
                    backgroundImage: `url('${heroSlides[currentSlide].image}')`,
                }}
            >
                <div className="hero-overlay">
                    <p className="hero-subtitle">
                        {heroSlides[currentSlide].subtitle}
                    </p>
                    <h1 className="hero-title serif-title">
                        {heroSlides[currentSlide].title}
                    </h1>
                    <p className="hero-desc">
                        {heroSlides[currentSlide].desc}
                    </p>
                    <Link to="/rooms" className="hero-btn">Khám Phá</Link>
                </div>
            </div>

            {/* Dots phân trang */}
            <div className="slider-dots">
                {heroSlides.map((_, index) => (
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