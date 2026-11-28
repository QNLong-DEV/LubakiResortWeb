import React, { useRef, useState } from 'react';
import { changePassword, getAvatarUrl, PASSWORD_PATTERN, updateProfile, uploadAvatar } from '../utils/authStore';
import { getErrorMessage } from '../api/client';
import '../styles/ProfileForm.css';

const AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const AVATAR_MAX_BYTES = 2 * 1024 * 1024;

// Ghép ngày sinh thành yyyy-MM-dd; trả về null nếu ngày không tồn tại (vd 31/02) hoặc ở tương lai
const toDateBorn = (year, month, day) => {
    const date = new Date(Number(year), Number(month) - 1, Number(day));
    const isRealDate = date.getFullYear() === Number(year)
        && date.getMonth() === Number(month) - 1
        && date.getDate() === Number(day);
    if (!isRealDate || date >= new Date()) return null;
    return `${year}-${month}-${day}`;
};

// firstName = Họ, lastName = Tên (giống SignupForm). gender gửi thẳng giá trị enum, "" (Khác) thành null
const toProfilePayload = (form) => ({
    firstName: form.firstName.trim(),
    lastName: form.lastName.trim(),
    phone: form.phone.trim() || null,
    email: form.email.trim(),
    dateBorn: toDateBorn(form.birthYear, form.birthMonth, form.birthDay),
    gender: form.gender || null,
});

// Kiểm tra giống ràng buộc trong UploadProfileRequest để báo lỗi ngay, khỏi phải gọi API
const validateProfile = (form) => {
    if (!form.firstName.trim() || !form.lastName.trim()) return 'Vui lòng nhập đủ họ và tên.';
    if (!form.email.trim()) return 'Vui lòng nhập email.';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return 'Email không đúng định dạng.';
    if (form.phone.trim() && !/^0\d{9}$/.test(form.phone.trim())) {
        return 'Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0.';
    }
    if (!toDateBorn(form.birthYear, form.birthMonth, form.birthDay)) return 'Ngày sinh không hợp lệ.';
    return '';
};

// Để trống cả 3 ô mật khẩu nghĩa là không đổi mật khẩu
const wantsPasswordChange = (form) => Boolean(form.currentPassword || form.password || form.confirmPassword);

const validatePassword = (form) => {
    if (!form.currentPassword) return 'Vui lòng nhập mật khẩu hiện tại để đổi mật khẩu.';
    if (!PASSWORD_PATTERN.test(form.password)) {
        return 'Mật khẩu mới phải có từ 9 đến 100 ký tự, gồm chữ hoa, chữ thường, chữ số và ký tự đặc biệt.';
    }
    if (form.password !== form.confirmPassword) return 'Mật khẩu nhập lại không khớp.';
    if (form.password === form.currentPassword) return 'Mật khẩu mới phải khác mật khẩu hiện tại.';
    return '';
};

const EyeIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#d4c485" strokeWidth="2">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
    </svg>
);

const PasswordField = ({ id, label, value, onChange, visible, onToggle, autoComplete }) => (
    <div className="profile-input-group">
        <label htmlFor={id}>{label}</label>
        <div className="profile-pwd-wrapper">
            <input
                type={visible ? 'text' : 'password'}
                id={id}
                name={id}
                value={value}
                onChange={onChange}
                placeholder="Để trống nếu không đổi"
                autoComplete={autoComplete}
            />
            <button
                type="button"
                className="profile-pwd-toggle"
                onClick={onToggle}
                aria-label={visible ? `Ẩn ${label.toLowerCase()}` : `Hiện ${label.toLowerCase()}`}
            >
                <EyeIcon />
            </button>
        </div>
    </div>
);

const ProfileForm = ({ user }) => {
    const [birthYear = '2000', birthMonth = '01', birthDay = '01'] = user.dateBorn?.split('-') ?? [];

    const [formData, setFormData] = useState({
        firstName: user.firstName ?? '',
        lastName: user.lastName ?? '',
        username: user.userName,
        currentPassword: '',
        password: '',
        confirmPassword: '',
        gender: user.gender ?? '',
        birthDay,
        birthMonth,
        birthYear,
        email: user.email ?? '',
        phone: user.phone ?? '',
    });
    const [saveNote, setSaveNote] = useState('');
    const [saving, setSaving] = useState(false);
    const [visiblePasswords, setVisiblePasswords] = useState({});
    const [isRobotChecked, setIsRobotChecked] = useState(false);

    const avatarInputRef = useRef(null);
    const [avatarNote, setAvatarNote] = useState('');
    const [uploadingAvatar, setUploadingAvatar] = useState(false);
    const avatarUrl = getAvatarUrl(user);

    const currentYear = new Date().getFullYear();
    const days = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0'));
    const months = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'));
    const years = Array.from({ length: 100 }, (_, i) => String(currentYear - i));

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const togglePassword = (name) => setVisiblePasswords((prev) => ({ ...prev, [name]: !prev[name] }));

    const handleAvatarChange = async (e) => {
        const file = e.target.files?.[0];
        e.target.value = ''; // chọn lại cùng một file vẫn kích hoạt onChange
        if (!file) return;

        if (!AVATAR_TYPES.includes(file.type)) {
            setAvatarNote('Ảnh đại diện chỉ nhận định dạng JPG, PNG hoặc WEBP.');
            return;
        }
        if (file.size > AVATAR_MAX_BYTES) {
            setAvatarNote('Ảnh tải lên tối đa 2MB.');
            return;
        }

        setUploadingAvatar(true);
        setAvatarNote('');
        try {
            await uploadAvatar(user.accountID, file);
            setAvatarNote('Đã cập nhật ảnh đại diện.');
        } catch (err) {
            setAvatarNote(getErrorMessage(err, 'Không thể tải ảnh lên, vui lòng thử lại.'));
        } finally {
            setUploadingAvatar(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const changingPassword = wantsPasswordChange(formData);
        const error = validateProfile(formData) || (changingPassword ? validatePassword(formData) : '');
        if (error) {
            setSaveNote(error);
            return;
        }

        setSaving(true);
        setSaveNote('');
        try {
            // Lưu xong, authStore cập nhật lại session nên Navbar và ProfileHeader hiện tên mới ngay
            await updateProfile(user.accountID, toProfilePayload(formData));
        } catch (err) {
            // Backend trả 409 khi email trùng, 400 khi dữ liệu sai: hiện đúng câu backend gửi về
            setSaveNote(getErrorMessage(err, 'Không thể lưu thông tin, vui lòng thử lại.'));
            setSaving(false);
            return;
        }

        if (!changingPassword) {
            setSaveNote('Đã lưu thông tin cá nhân.');
            setSaving(false);
            return;
        }

        try {
            await changePassword(user.accountID, formData.currentPassword, formData.password);
            setFormData((prev) => ({ ...prev, currentPassword: '', password: '', confirmPassword: '' }));
            setSaveNote('Đã lưu thông tin cá nhân và đổi mật khẩu.');
        } catch (err) {
            setSaveNote(`Đã lưu thông tin cá nhân nhưng chưa đổi được mật khẩu: ${getErrorMessage(err, 'vui lòng thử lại.')}`);
        } finally {
            setSaving(false);
        }
    };

    return (
        <section className="profile-form-card">
            {/* Khu vực Avatar */}
            <div className="profile-avatar-section">
                <div className="profile-avatar-circle">
                    {avatarUrl ? (
                        <img src={avatarUrl} alt="Ảnh đại diện" className="profile-avatar-img" />
                    ) : (
                        <svg viewBox="0 0 100 100" className="profile-avatar-svg" aria-hidden="true">
                            <circle cx="50" cy="36" r="16" fill="none" stroke="#ffffff" strokeWidth="1.8" />
                            <path
                                d="M22 86 C22 64, 78 64, 78 86"
                                fill="none"
                                stroke="#ffffff"
                                strokeWidth="1.8"
                            />
                        </svg>
                    )}
                </div>
                <input
                    ref={avatarInputRef}
                    type="file"
                    accept={AVATAR_TYPES.join(',')}
                    onChange={handleAvatarChange}
                    hidden
                />
                <button
                    type="button"
                    className="profile-avatar-edit"
                    onClick={() => avatarInputRef.current?.click()}
                    disabled={uploadingAvatar}
                >
                    {uploadingAvatar ? 'Đang tải ảnh...' : 'Chỉnh sửa'}
                </button>
                {avatarNote && <p className="profile-avatar-note" role="status">{avatarNote}</p>}
            </div>

            {/* Biểu mẫu 2 cột */}
            <form onSubmit={handleSubmit} className="profile-form-grid">
                {/* Cột Trái */}
                <div className="profile-form-col">
                    {/* Họ */}
                    <div className="profile-input-group">
                        <label htmlFor="firstName">Họ</label>
                        <input
                            type="text"
                            id="firstName"
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleChange}
                            autoComplete="family-name"
                        />
                    </div>

                    {/* Tên tài khoản: không cho sửa */}
                    <div className="profile-input-group">
                        <label htmlFor="username">Tên tài khoản</label>
                        <input
                            type="text"
                            id="username"
                            name="username"
                            value={formData.username}
                            readOnly
                        />
                    </div>

                    {/* Giới tính: giá trị là enum Gender của backend */}
                    <div className="profile-input-group">
                        <label htmlFor="gender">Giới tính</label>
                        <div className="profile-select-wrapper">
                            <select
                                id="gender"
                                name="gender"
                                value={formData.gender}
                                onChange={handleChange}
                            >
                                <option value="MALE">Nam</option>
                                <option value="FEMALE">Nữ</option>
                                <option value="">Khác</option>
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

                    {/* Email */}
                    <div className="profile-input-group">
                        <label htmlFor="email">Email</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            autoComplete="email"
                        />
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
                        <label htmlFor="lastName">Tên</label>
                        <input
                            type="text"
                            id="lastName"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleChange}
                            autoComplete="given-name"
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
                            autoComplete="tel"
                        />
                    </div>

                    {/* Đổi mật khẩu: để trống cả 3 ô nếu không đổi */}
                    <PasswordField
                        id="currentPassword"
                        label="Mật khẩu hiện tại"
                        value={formData.currentPassword}
                        onChange={handleChange}
                        visible={visiblePasswords.currentPassword}
                        onToggle={() => togglePassword('currentPassword')}
                        autoComplete="current-password"
                    />
                    <PasswordField
                        id="password"
                        label="Mật khẩu mới"
                        value={formData.password}
                        onChange={handleChange}
                        visible={visiblePasswords.password}
                        onToggle={() => togglePassword('password')}
                        autoComplete="new-password"
                    />
                    <PasswordField
                        id="confirmPassword"
                        label="Nhập lại mật khẩu mới"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        visible={visiblePasswords.confirmPassword}
                        onToggle={() => togglePassword('confirmPassword')}
                        autoComplete="new-password"
                    />

                    {/* Nút Cập Nhật Thông Tin */}
                    {saveNote && <p className="profile-save-note" role="status">{saveNote}</p>}
                    <div className="profile-submit-wrap">
                        <button type="submit" className="profile-submit-btn" disabled={saving}>
                            {saving ? 'Đang lưu...' : 'Cập Nhật Thông Tin'}
                        </button>
                    </div>
                </div>
            </form>
        </section>
    );
};

export default ProfileForm;
