import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { login } from '../utils/authStore';
import '../styles/LoginForm.css';

const LoginForm = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isRobotChecked, setIsRobotChecked] = useState(false);
    const navigate = useNavigate();
    const from = useLocation().state?.from;

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!username.trim() || !password) {
            setError('Vui lòng nhập tên tài khoản và mật khẩu.');
            return;
        }

        setError('');
        setIsSubmitting(true);
        try {
            await login(username.trim(), password);
            // Quay lại trang đang vào dở, giữ cả phòng khách đã chọn
            navigate(from?.pathname ?? '/home', { replace: true, state: from?.state });
        } catch (err) {
            setError(
                err.response
                    ? 'Tên tài khoản hoặc mật khẩu không chính xác.'
                    : 'Không kết nối được máy chủ. Vui lòng thử lại sau.'
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="login-form-wrapper">
            {/* Brand Header */}
            <div className="brand-header">
                <h2 className="brand-title">Lubaki<br />Resort</h2>
                <h1 className="page-title">Đăng nhập</h1>
            </div>

            {/* Form nhập liệu */}
            <form onSubmit={handleSubmit} className="login-form">
                <div className="input-group">
                    <label htmlFor="username">Tên tài khoản</label>
                    <div className="input-field">
                        <input
                            type="text"
                            id="username"
                            placeholder="Nhập tên tài khoản"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </div>
                </div>

                <div className="input-group">
                    <label htmlFor="password">Mật khẩu</label>
                    <div className="input-field">
                        <input
                            type={showPassword ? 'text' : 'password'}
                            id="password"
                            placeholder="Nhập mật khẩu"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <button
                            type="button"
                            className="btn-toggle-pwd"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label="Ẩn hoặc hiện mật khẩu"
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d4c485" strokeWidth="2">
                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                <circle cx="12" cy="12" r="3" />
                            </svg>
                        </button>
                    </div>
                    {error && <span className="error-message" role="alert">{error}</span>}
                </div>

                {/* Khung reCAPTCHA giả, giữ làm mẫu giao diện */}
                <div className="recaptcha-box">
                    <div className="recaptcha-left">
                        <input
                            type="checkbox"
                            id="robot-check"
                            checked={isRobotChecked}
                            onChange={(e) => setIsRobotChecked(e.target.checked)}
                        />
                        <label htmlFor="robot-check">I'm not a robot</label>
                    </div>
                    <div className="recaptcha-right">
                        <img
                            src="https://www.gstatic.com/recaptcha/api2/logo_48.png"
                            alt="reCAPTCHA"
                            className="recaptcha-logo"
                        />
                        <span className="recaptcha-text">reCAPTCHA</span>
                    </div>
                </div>

                {/* Nút Submit */}
                <button type="submit" className="btn-submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
                </button>

                {/* Link tạo tài khoản */}
                <p className="signup-prompt">
                    Chưa có tài khoản? <Link to="/signup" state={{ from }} className="signup-link">Tạo tài khoản</Link>
                </p>
            </form>
        </div>
    );
};

export default LoginForm;