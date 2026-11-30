import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/LandingIntro.css';
import '../styles/AboutPage.css';

const LandingIntro = () => {
    return (
        <section className="landing-intro" id="about">
            <h2 className="intro-heading serif-title">
                Lubaki: Nơi Khởi Nguồn<br />Của Sự Thư Thái
            </h2>

            <div className="intro-grid">
                <div className="intro-left">
                    <p className="intro-text">
                        Giữa những bộn bề của cuộc sống hiện đại, Lubaki Resort mở ra một ốc đảo
                        tĩnh lặng, nơi thiên nhiên nguyên sơ giao hòa cùng kiến trúc đương đại
                        tinh tế. Từng góc nhỏ tại đây đều được chăm chút tỉ mỉ nhằm đánh thức mọi
                        giác quan và mang lại sự cân bằng trọn vẹn cho kỳ nghỉ của bạn.
                    </p>
                    {/* Mở trang "Về chúng tôi": câu chuyện, lịch sử, hội đồng quản trị */}
                    <Link to="/about" className="intro-more-btn">TÌM HIỂU THÊM</Link>
                    <img
                        src="https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80"
                        alt="Hồ bơi Lubaki"
                        className="intro-img-pool"
                    />
                </div>

                <div className="intro-right">
                    <img
                        src="https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80"
                        alt="Phòng ngủ Lubaki"
                        className="intro-img-bedroom"
                    />
                    <img
                        src="https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=600&q=80"
                        alt="Thư giãn tại Lubaki"
                        className="intro-img-relax"
                    />
                </div>
            </div>
        </section>
    );
};

export default LandingIntro;