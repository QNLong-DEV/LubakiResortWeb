import React, { useState } from 'react';
import '../styles/LoginForm.css';

const LoginForm = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('Sai mật khẩu'); // Để mặc định giống ảnh mẫu
    const [isRobotChecked, setIsRobotChecked] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        // Xử lý logic đăng nhập tại đây
        console.log({ username, password, isRobotChecked });
    };

    return (
        <div className="login-form-wrapper">
            {/* Brand Header */}
            <div className="brand-header">
                <h2 className="brand-title">Lubaki<br />Resort</h2>
                <h1 className="page-title">Đăng nhập</h1>
            </div>

            {/* Nút Google */}
            <button type="button" className="btn-google">
                <svg className="google-icon" viewBox="0 0 24 24" width="18" height="18">
                    <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z" />
                    <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z" />
                    <path fill="#FBBC05" d="M5.3 14.8c-.2-.8-.4-1.6-.4-2.5s.2-1.7.4-2.5L1.6 7C.6 9 0 11.2 0 13.5s.6 4.5 1.6 6.5l3.7-2.9z" />
                    <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5L1.6 17c1.9 3.9 5.8 7 10.4 7z" />
                </svg>
                <span>Login with Google</span>
            </button>

            {/* Dòng kẻ phân cách OR */}
            <div className="divider">
                <span className="divider-text">OR</span>
            </div>

            {/* Form nhập liệu */}
            <form onSubmit={handleSubmit} className="login-form">
                <div className="input-group">
                    <label htmlFor="username">Tên tài khoản</label>
                    <div className="input-field">
                        <input
                            type="text"
                            id="username"
                            placeholder="Enter your user name"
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
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <button
                            type="button"
                            className="btn-toggle-pwd"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label="Toggle password visibility"
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d4c485" strokeWidth="2">
                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                <circle cx="12" cy="12" r="3" />
                            </svg>
                        </button>
                    </div>
                    {error && <span className="error-message">{error}</span>}
                </div>

                {/* Giả lập khung reCAPTCHA (Có thể thay bằng thư viện react-google-recaptcha) */}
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
                <button type="submit" className="btn-submit">
                    Log In
                </button>

                {/* Link tạo tài khoản */}
                <p className="signup-prompt">
                    Don't have an account? <a href="#create" className="signup-link">Create account</a>
                </p>
            </form>
        </div>
    );
};

export default LoginForm;