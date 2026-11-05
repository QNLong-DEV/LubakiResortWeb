import React, { useState, useEffect } from 'react';
import '../styles/PaymentTopSection.css';

const PaymentTopSection = () => {
    // Khởi tạo bộ đếm ngược 15 phút (900 giây)
    const [secondsLeft, setSecondsLeft] = useState(15 * 60);

    useEffect(() => {
        if (secondsLeft <= 0) return;
        const timer = setInterval(() => {
            setSecondsLeft((prev) => prev - 1);
        }, 1000);
        return () => clearInterval(timer);
    }, [secondsLeft]);

    const formatTime = (totalSeconds) => {
        const mins = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
        const secs = String(totalSeconds % 60).padStart(2, '0');
        return `${mins}:${secs}`;
    };

    return (
        <div className="payment-top-grid">
            {/* Cột trái: Thời hạn thanh toán */}
            <section className="payment-card timer-card">
                <div className="timer-header">
                    <span className="timer-icon">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2">
                            <circle cx="12" cy="13" r="8" />
                            <path d="M12 9v4l2 2" />
                            <path d="M5 3 2 6" />
                            <path d="m22 6-3-3" />
                        </svg>
                    </span>
                    <div>
                        <h2 className="timer-title">Thời hạn thanh toán</h2>
                        <p className="timer-desc">
                            Đơn đặt phòng sẽ tự động hủy nếu không nhận được thanh toán trong thời gian quy định.
                        </p>
                    </div>
                </div>

                <div className="timer-countdown-block">
                    <div className="timer-digits">{formatTime(secondsLeft)}</div>
                    <span className="timer-unit">Phút còn lại</span>
                    <p className="timer-note">
                        Sau khi hết hạn, vui lòng quay lại trang đặt phòng để tạo đơn mới.
                    </p>
                </div>

                <div className="timer-status-box">
                    <span className="status-spinner">↻</span>
                    <span>Chờ thanh toán</span>
                </div>
            </section>

            {/* Cột phải: Mã QR chuyển khoản */}
            <section className="payment-card qr-card">
                <div className="qr-card-header">
                    <div>
                        <h2 className="qr-title">Mã QR chuyển khoản</h2>
                        <p className="qr-sub">
                            Dùng ứng dụng ngân hàng quét mã để chuyển khoản nhanh.
                        </p>
                    </div>
                    <span className="qr-badge">Minh họa</span>
                </div>

                <div className="qr-display-area">
                    <div className="qr-frame">
                        <img
                            src="https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=LUBAKI-DM-001234"
                            alt="QR Chuyển khoản minh họa"
                            className="qr-image"
                        />
                    </div>
                    <h4 className="qr-caption-title">QR minh họa</h4>
                    <p className="qr-caption-sub">
                        Không dùng QR này để chuyển khoản thực tế. Thông tin ngân hàng dưới đây chỉ để minh họa.
                    </p>
                </div>
            </section>
        </div>
    );
};

export default PaymentTopSection;