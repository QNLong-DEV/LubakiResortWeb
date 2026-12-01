import React, { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { login } from '../utils/authStore';
import { getErrorMessage } from '../api/client';
import RecaptchaBox from './RecaptchaBox';
import { EyeIcon } from './common/Icons';
import '../styles/LoginForm.css';

const LoginForm = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [captchaToken, setCaptchaToken] = useState(null);
    const captchaRef = useRef(null);
    const navigate = useNavigate();
    const from = useLocation().state?.from;

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!username.trim() || !password) {
            setError('Vui lòng nhập tên tài khoản và mật khẩu.');
            return;
        }
        if (!captchaToken) {
            setError('Vui lòng tick ô "Tôi không phải người máy".');
            return;
        }

        setError('');
        setIsSubmitting(true);
        try {
            const loggedUser = await login(username.trim(), password, captchaToken);
            // Nếu đăng nhập bằng tài khoản MANAGER (không có trang trước đó) thì vào thẳng /manager
            const fallback = loggedUser?.role === 'MANAGER' ? '/manager' : '/home';
            navigate(from?.pathname ?? fallback, { replace: true, state: from?.state });
        } catch (err) {
            const status = err.response?.status;
            // 400 (reCAPTCHA), 403 (tài khoản bị khóa), 429 (sai quá 5 lần): hiển thị đúng lý do từ server
            const fallback = status === 400
                ? 'Xác nhận reCAPTCHA không hợp lệ, vui lòng tick lại.'
                : 'Tên tài khoản hoặc mật khẩu không chính xác.';
            setError(
                !err.response
                    ? 'Không kết nối được máy chủ. Vui lòng thử lại sau.'
                    : [400, 403, 429].includes(status)
                        ? getErrorMessage(err, fallback)
                        : 'Tên tài khoản hoặc mật khẩu không chính xác.'
            );
            // Token reCAPTCHA chỉ dùng được 1 lần: bắt tick lại trước lần thử tiếp theo
            captchaRef.current?.reset();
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
                            <EyeIcon size={20} />
                        </button>
                    </div>
                    {error && <span className="error-message" role="alert">{error}</span>}
                </div>

                {/* reCAPTCHA thật của Google: tick xong mới đăng nhập được */}
                <RecaptchaBox ref={captchaRef} onChange={setCaptchaToken} />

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