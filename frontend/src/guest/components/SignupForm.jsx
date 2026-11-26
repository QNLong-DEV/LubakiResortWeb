import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { register } from '../utils/authStore';
import '../styles/SignupForm.css';

// Cùng quy tắc với PasswordPolicy.REGEX ở backend
const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{9,100}$/;

const emptyForm = {
    firstName: '',
    lastName: '',
    userName: '',
    phone: '',
    email: '',
    dateBorn: '',
    gender: '',
    password: '',
    confirmPassword: '',
};

const SignupForm = () => {
    const [form, setForm] = useState(emptyForm);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isRobotChecked, setIsRobotChecked] = useState(false);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();
    const from = useLocation().state?.from;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const validate = () => {
        const required = [form.firstName, form.lastName, form.userName, form.phone, form.email];
        if (required.some((value) => !value.trim())) {
            return 'Vui lòng nhập đủ họ, tên, tên tài khoản, số điện thoại và email.';
        }
        // Khớp với PasswordPolicy của backend (tài liệu mục 2.3.2): từ 9 đến 100 ký tự,
        // có chữ hoa, chữ thường, chữ số và ký tự đặc biệt
        if (!PASSWORD_PATTERN.test(form.password)) {
            return 'Mật khẩu phải có từ 9 đến 100 ký tự, gồm chữ hoa, chữ thường, chữ số và ký tự đặc biệt.';
        }
        if (form.password !== form.confirmPassword) {
            return 'Mật khẩu nhập lại không khớp.';
        }
        return '';
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const validationError = validate();
        setError(validationError);
        if (validationError) return;

        setIsSubmitting(true);
        try {
            await register({
                userName: form.userName.trim(),
                passWord: form.password,
                firstName: form.firstName.trim(),
                lastName: form.lastName.trim(),
                phone: form.phone.trim(),
                email: form.email.trim(),
                dateBorn: form.dateBorn || null,
                gender: form.gender || null,
            });
            navigate(from?.pathname ?? '/home', { replace: true, state: from?.state });
        } catch (err) {
            setError(
                err.response
                    ? 'Không tạo được tài khoản. Tên tài khoản hoặc email có thể đã được sử dụng.'
                    : 'Không kết nối được máy chủ. Vui lòng thử lại sau.'
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const textField = (name, label, placeholder, type = 'text') => (
        <div className="signup-input-group">
            <label htmlFor={name}>{label}</label>
            <div className="signup-input-field">
                <input
                    type={type}
                    id={name}
                    name={name}
                    placeholder={placeholder}
                    value={form[name]}
                    onChange={handleChange}
                />
            </div>
        </div>
    );

    const passwordToggle = (isShown, setIsShown, label) => (
        <button
            type="button"
            className="signup-btn-toggle-pwd"
            onClick={() => setIsShown(!isShown)}
            aria-label={label}
        >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d4c485" strokeWidth="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
            </svg>
        </button>
    );

    return (
        <div className="signup-form-wrapper">
            {/* Brand Header */}
            <div className="signup-brand-header">
                <h2 className="signup-brand-title">Lubaki<br />Resort</h2>
                <h1 className="signup-page-title">Đăng ký</h1>
            </div>

            {/* Form nhập liệu */}
            <form onSubmit={handleSubmit} className="signup-form" noValidate>
                {textField('firstName', 'Họ', 'Nhập họ')}
                {textField('lastName', 'Tên', 'Nhập tên')}
                {textField('userName', 'Tên tài khoản', 'Nhập tên tài khoản')}
                {textField('phone', 'Số điện thoại', 'Nhập số điện thoại', 'tel')}
                {textField('email', 'Email', 'Nhập email', 'email')}
                {textField('dateBorn', 'Ngày sinh (không bắt buộc)', '', 'date')}

                <div className="signup-input-group">
                    <label htmlFor="gender">Giới tính (không bắt buộc)</label>
                    <div className="signup-input-field">
                        <select id="gender" name="gender" value={form.gender} onChange={handleChange}>
                            <option value="">Chọn giới tính</option>
                            <option value="MALE">Nam</option>
                            <option value="FEMALE">Nữ</option>
                        </select>
                    </div>
                </div>

                {/* Mật khẩu */}
                <div className="signup-input-group">
                    <label htmlFor="password">Mật khẩu</label>
                    <div className="signup-input-field">
                        <input
                            type={showPassword ? 'text' : 'password'}
                            id="password"
                            name="password"
                            placeholder="Nhập mật khẩu"
                            value={form.password}
                            onChange={handleChange}
                        />
                        {passwordToggle(showPassword, setShowPassword, 'Ẩn hoặc hiện mật khẩu')}
                    </div>
                    <span className="signup-helper-text">Từ 9 ký tự, gồm chữ hoa, chữ thường, chữ số và ký tự đặc biệt</span>
                </div>

                {/* Nhập lại mật khẩu */}
                <div className="signup-input-group">
                    <label htmlFor="confirmPassword">Nhập lại mật khẩu</label>
                    <div className="signup-input-field">
                        <input
                            type={showConfirmPassword ? 'text' : 'password'}
                            id="confirmPassword"
                            name="confirmPassword"
                            placeholder="Nhập lại mật khẩu"
                            value={form.confirmPassword}
                            onChange={handleChange}
                        />
                        {passwordToggle(showConfirmPassword, setShowConfirmPassword, 'Ẩn hoặc hiện mật khẩu nhập lại')}
                    </div>
                </div>

                {/* Khung reCAPTCHA giả, giữ làm mẫu giao diện */}
                <div className="signup-recaptcha-box">
                    <div className="signup-recaptcha-left">
                        <input
                            type="checkbox"
                            id="signup-robot-check"
                            checked={isRobotChecked}
                            onChange={(e) => setIsRobotChecked(e.target.checked)}
                        />
                        <label htmlFor="signup-robot-check">I'm not a robot</label>
                    </div>
                    <div className="signup-recaptcha-right">
                        <img
                            src="https://www.gstatic.com/recaptcha/api2/logo_48.png"
                            alt="reCAPTCHA"
                            className="signup-recaptcha-logo"
                        />
                        <span className="signup-recaptcha-text">reCAPTCHA</span>
                    </div>
                </div>

                {error && <p className="signup-error" role="alert">{error}</p>}

                {/* Nút tạo tài khoản */}
                <button type="submit" className="signup-btn-submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Đang tạo tài khoản...' : 'Tạo tài khoản'}
                </button>

                {/* Link chuyển sang Login */}
                <p className="login-prompt">
                    Đã có tài khoản? <Link to="/login" state={{ from }} className="login-link">Đăng nhập</Link>
                </p>
            </form>
        </div>
    );
};

export default SignupForm;
