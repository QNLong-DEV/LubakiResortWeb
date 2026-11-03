import React from 'react';
import '../styles/LoginBanner.css';

const LoginBanner = () => {
    return (
        <div className="login-banner">
            <div className="banner-overlay">
                <div className="banner-content">
                    <h2 className="banner-text">
                        Đăng nhập – khám phá kỳ<br />
                        nghỉ tuyệt vời đang chờ<br />
                        đón bạn!
                    </h2>
                </div>
            </div>
        </div>
    );
};

export default LoginBanner;