import React, { useState } from 'react';
import '../styles/ProfileForm.css';

const genderLabels = { MALE: 'Nam', FEMALE: 'Nữ' };

const ProfileForm = ({ user }) => {
    const [birthYear = '2000', birthMonth = '01', birthDay = '01'] = user.dateBorn?.split('-') ?? [];

    // Dữ liệu mẫu lưu họ ở firstName và tên ở lastName
    const [formData, setFormData] = useState({
        lastName: user.firstName ?? '',
        firstName: user.lastName ?? '',
        username: user.userName,
        password: '***************',
        confirmPassword: '***************',
        gender: genderLabels[user.gender] ?? 'Khác',
        birthDay,
        birthMonth,
        birthYear,
        email: user.email ?? '',
        phone: user.phone ?? '',
    });
    const [saveNote, setSaveNote] = useState('');

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isRobotChecked, setIsRobotChecked] = useState(false);

    const days = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0'));
    const months = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'));
    const years = Array.from({ length: 70 }, (_, i) => String(2026 - i));

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // Backend chưa có API cập nhật hồ sơ
        setSaveNote('Chức năng cập nhật hồ sơ chưa được kết nối với hệ thống nên thay đổi chưa được lưu.');
    };

    return (
        <section className="profile-form-card">
            {/* Khu vực Avatar */}
            <div className="profile-avatar-section">
                <div className="profile-avatar-circle">
                    <svg viewBox="0 0 100 100" className="profile-avatar-svg">
                        <circle cx="50" cy="36" r="16" fill="none" stroke="#ffffff" strokeWidth="1.8" />
                        <path
                            d="M22 86 C22 64, 78 64, 78 86"
                            fill="none"
                            stroke="#ffffff"
                            strokeWidth="1.8"
                        />
                    </svg>
                </div>
                <button type="button" className="profile-avatar-edit">
                    Chỉnh sửa
                </button>
            </div>

            {/* Biểu mẫu 2 cột */}
            <form onSubmit={handleSubmit} className="profile-form-grid">
                {/* Cột Trái */}
                <div className="profile-form-col">
                    {/* Họ */}
                    <div className="profile-input-group">
                        <label htmlFor="lastName">Họ</label>
                        <input
                            type="text"
                            id="lastName"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleChange}
                        />
                    </div>

                    {/* Tên tài khoản */}
                    <div className="profile-input-group">
                        <label htmlFor="username">Tên tài khoản</label>
                        <input
                            type="text"
                            id="username"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                        />
                    </div>

                    {/* Giới tính */}
                    <div className="profile-input-group">
                        <label htmlFor="gender">Giới tính</label>
                        <div className="profile-select-wrapper">
                            <select
                                id="gender"
                                name="gender"
                                value={formData.gender}
                                onChange={handleChange}
                            >
                                <option value="Nam">Nam</option>
                                <option value="Nữ">Nữ</option>
                                <option value="Khác">Khác</option>
                            </select>
                            <span className="select-arrow">⌄</span>
                        </div>
                    </div>

                    {/* Ngày - Tháng - Năm sinh */}
                    <div className="profile-dob-row">
                        <div className="profile-dob-item">
                            <label htmlFor="birthDay">Ngày sinh</label>
                            <div className="profile-select-wrapper">
                                <select
                                    id="birthDay"
                                    name="birthDay"
                                    value={formData.birthDay}
                                    onChange={handleChange}
                                >
                                    {days.map((d) => (
                                        <option key={d} value={d}>{d}</option>
                                    ))}
                                </select>
                                <span className="select-arrow">⌄</span>
                            </div>
                        </div>

                        <div className="profile-dob-item">
                            <label htmlFor="birthMonth">Tháng</label>
                            <div className="profile-select-wrapper">
                                <select
                                    id="birthMonth"
                                    name="birthMonth"
                                    value={formData.birthMonth}
                                    onChange={handleChange}
                                >
                                    {months.map((m) => (
                                        <option key={m} value={m}>{m}</option>
                                    ))}
                                </select>
                                <span className="select-arrow">⌄</span>
                            </div>
                        </div>

                        <div className="profile-dob-item dob-year">
                            <label htmlFor="birthYear">Năm</label>
                            <div className="profile-select-wrapper">
                                <select
                                    id="birthYear"
                                    name="birthYear"
                                    value={formData.birthYear}
                                    onChange={handleChange}
                                >
                                    {years.map((y) => (
                                        <option key={y} value={y}>{y}</option>
                                    ))}
                                </select>
                                <span className="select-arrow">⌄</span>
                            </div>
                        </div>
                    </div>

                    {/* Khung reCAPTCHA */}
                    <div className="profile-recaptcha-box">
                        <div className="recaptcha-left">
                            <input
                                type="checkbox"
                                id="profile-robot-check"
                                checked={isRobotChecked}
                                onChange={(e) => setIsRobotChecked(e.target.checked)}
                            />
                            <label htmlFor="profile-robot-check">I'm not a robot</label>
                        </div>
                        <div className="recaptcha-right">
                            <img
                                src="https://www.gstatic.com/recaptcha/api2/logo_48.png"
                                alt="reCAPTCHA"
                            />
                            <span>reCAPTCHA</span>
                            <small>Privacy - Terms</small>
                        </div>
                    </div>
                </div>

                {/* Cột Phải */}
                <div className="profile-form-col">
                    {/* Tên */}
                    <div className="profile-input-group">
                        <label htmlFor="firstName">Tên</label>
                        <input
                            type="text"
                            id="firstName"
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleChange}
                        />
                    </div>

                    {/* Mật khẩu */}
                    <div className="profile-input-group">
                        <label htmlFor="password">Mật khẩu</label>
                        <div className="profile-pwd-wrapper">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                id="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                            />
                            <button
                                type="button"
                                className="profile-pwd-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label="Toggle password"
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#d4c485" strokeWidth="2">
                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                    <circle cx="12" cy="12" r="3" />
                                </svg>
                            </button>
                        </div>
                    </div>

                    {/* Nhập lại mật khẩu */}
                    <div className="profile-input-group">
                        <label htmlFor="confirmPassword">Nhập lại mật khẩu</label>
                        <div className="profile-pwd-wrapper">
                            <input
                                type={showConfirmPassword ? 'text' : 'password'}
                                id="confirmPassword"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                            />
                            <button
                                type="button"
                                className="profile-pwd-toggle"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                aria-label="Toggle confirm password"
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#d4c485" strokeWidth="2">
                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                    <circle cx="12" cy="12" r="3" />
                                </svg>
                            </button>
                        </div>
                    </div>

                    {/* Email */}
                    <div className="profile-input-group">
                        <label htmlFor="email">Email</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                        />
                    </div>

                    {/* Số điện thoại */}
                    <div className="profile-input-group">
                        <label htmlFor="phone">Số điện thoại</label>
                        <input
                            type="tel"
                            id="phone"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                        />
                    </div>

                    {/* Nút Cập Nhật Thông Tin */}
                    {saveNote && <p className="profile-save-note" role="status">{saveNote}</p>}
                    <div className="profile-submit-wrap">
                        <button type="submit" className="profile-submit-btn">
                            Cập Nhật Thông Tin
                        </button>
                    </div>
                </div>
            </form>
        </section>
    );
};

export default ProfileForm;