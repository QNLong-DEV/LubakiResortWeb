import React from 'react';
import '../styles/SignupBanner.css';

const SignupBanner = () => {
    return (
        <div className="signup-banner">
            <div className="signup-banner-overlay">
                <div className="signup-banner-content">
                    <h2 className="signup-banner-title">
                        Khám phá nét xa hoa, kỳ thú<br />
                        và thư thái – Đồng hành<br />
                        cùng chúng tôi ngay!
                    </h2>
                    <p className="signup-banner-subtitle">
                        Đăng ký tài khoản miễn phí để trải nghiệm tối ưu dịch vụ của Lubaki<br />
                        Resort
                    </p>
                </div>
            </div>
        </div>
    );
};

export default SignupBanner;