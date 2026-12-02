import React, { useState, useEffect } from 'react';
import '../styles/PaymentTopSection.css';

const getSecondsLeft = (expiresAt) =>
    Math.max(Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 1000), 0);

// Thẻ "Thời hạn thanh toán": đếm ngược tới hạn giữ phòng 15 phút của đơn
const PaymentTopSection = ({ expiresAt, onExpire }) => {
    // Tính từ hạn giữ phòng của đơn nên tải lại trang không làm đồng hồ đếm lại
    const [secondsLeft, setSecondsLeft] = useState(() => getSecondsLeft(expiresAt));

    useEffect(() => {
        const timer = setInterval(() => {
            const seconds = getSecondsLeft(expiresAt);
            setSecondsLeft(seconds);
            if (seconds === 0) {
                clearInterval(timer);
                onExpire();
            }
        }, 1000);
        return () => clearInterval(timer);
    }, [expiresAt, onExpire]);

    const formatTime = (totalSeconds) => {
        const mins = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
        const secs = String(totalSeconds % 60).padStart(2, '0');
        return `${mins}:${secs}`;
    };

    return (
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
    );
};

export default PaymentTopSection;
