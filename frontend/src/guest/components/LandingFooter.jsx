import React from 'react';
import '../styles/LandingFooter.css';

const LandingFooter = () => {
    return (
        <footer className="landing-footer" id="contact">
            <div className="footer-container">
                <div className="footer-col">
                    <h3 className="footer-brand">LUBAKI RESORT</h3>
                    <p className="footer-text">
                        Nơi giao thoa giữa vẻ đẹp thiên nhiên kỳ vĩ và dịch vụ nghỉ dưỡng
                        chuẩn 5 sao quốc tế. Hãy để mỗi chuyến đi của bạn là một kỷ niệm
                        vàng son đáng nhớ.
                    </p>
                </div>

                <div className="footer-col">
                    <h4 className="footer-heading">Contact</h4>
                    <p className="footer-text">+84 (0) 236 888 999</p>
                    <p className="footer-text">booking@lubakiresort.com</p>
                    <p className="footer-text">Bãi Dài, Cam Ranh, Khánh Hòa</p>
                </div>

                <div className="footer-col">
                    <h4 className="footer-heading">Social Media</h4>
                    <div className="footer-socials">
                        <a href="#fb">f</a>
                        <a href="#ig">ig</a>
                        <a href="#tw">t</a>
                        <a href="#yt">in</a>
                    </div>
                </div>
            </div>

            <div className="footer-bottom">
                <p>© Copyright Lubaki Resort 2026</p>
            </div>
        </footer>
    );
};

export default LandingFooter;