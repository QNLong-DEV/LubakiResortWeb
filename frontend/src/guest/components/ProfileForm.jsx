import React, { useRef, useState } from 'react';
import { getAvatarUrl, updateProfile, uploadAvatar } from '../utils/authStore';
import { getErrorMessage } from '../api/client';
import RecaptchaBox from './RecaptchaBox';
import { EMAIL_MESSAGE, EMAIL_PATTERN, PHONE_MESSAGE, PHONE_PATTERN, normalizePhone } from '../utils/validators';
import ChangePasswordModal from './ChangePasswordModal';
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
    userName: form.username.trim(),
    firstName: form.firstName.trim(),
    lastName: form.lastName.trim(),
    phone: normalizePhone(form.phone) || null,
    email: form.email.trim(),
    dateBorn: toDateBorn(form.birthYear, form.birthMonth, form.birthDay),
    gender: form.gender || null,
});

// Kiểm tra giống ràng buộc trong UploadProfileRequest để báo lỗi ngay, khỏi phải gọi API
const validateProfile = (form) => {
    if (!form.firstName.trim() || !form.lastName.trim()) return 'Vui lòng nhập đủ họ và tên.';
    if (!form.username.trim()) return 'Vui lòng nhập tên tài khoản.';
    if (form.username.trim().length > 100) return 'Tên tài khoản tối đa 100 ký tự.';
    if (!form.email.trim()) return 'Vui lòng nhập email.';
    if (!EMAIL_PATTERN.test(form.email.trim())) return EMAIL_MESSAGE;
    // Số điện thoại không bắt buộc, có nhập thì phải đúng định dạng
    const phone = normalizePhone(form.phone);
    if (phone && !PHONE_PATTERN.test(phone)) return PHONE_MESSAGE;
    if (!toDateBorn(form.birthYear, form.birthMonth, form.birthDay)) return 'Ngày sinh không hợp lệ.';
    return '';
};

const ProfileForm = ({ user }) => {
    const [birthYear = '2000', birthMonth = '01', birthDay = '01'] = user.dateBorn?.split('-') ?? [];

    const [formData, setFormData] = useState({
        firstName: user.firstName ?? '',
        lastName: user.lastName ?? '',
        username: user.userName,
        gender: user.gender ?? '',
        birthDay,
        birthMonth,
        birthYear,
        email: user.email ?? '',
        phone: user.phone ?? '',
    });
    const [saveNote, setSaveNote] = useState('');
    const [saving, setSaving] = useState(false);
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [captchaToken, setCaptchaToken] = useState(null);
    const captchaRef = useRef(null);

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

        const error = validateProfile(formData);
        if (error) {
            setSaveNote(error);
            return;
        }
        if (!captchaToken) {
            setSaveNote('Vui lòng tick ô "Tôi không phải người máy".');
            return;
        }

        // Token reCAPTCHA chỉ dùng được 1 lần: lấy ra rồi reset ô tick, lần lưu sau phải tick lại
        const token = captchaToken;
        captchaRef.current?.reset();

        setSaving(true);
        setSaveNote('');
        try {
            // Lưu xong, authStore cập nhật lại session nên Navbar và ProfileHeader hiện tên mới ngay
            await updateProfile(user.accountID, toProfilePayload(formData), token);
            setSaveNote('Đã lưu thông tin cá nhân.');
        } catch (err) {
            // Backend trả 409 khi tên tài khoản hoặc email trùng, 400 khi dữ liệu sai hoặc reCAPTCHA sai: hiện đúng câu backend gửi về
            setSaveNote(getErrorMessage(err, 'Không thể lưu thông tin, vui lòng thử lại.'));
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

                    {/* Tên tài khoản: được đổi, backend báo 409 nếu tên đã có người dùng */}
                    <div className="profile-input-group">
                        <label htmlFor="username">Tên tài khoản</label>
                        <input
                            type="text"
                            id="username"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            maxLength={100}
                            autoComplete="username"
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

                    {/* reCAPTCHA thật của Google: tick xong mới lưu thông tin được */}
                    <RecaptchaBox ref={captchaRef} onChange={setCaptchaToken} />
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

                    {/* Mật khẩu: đổi trong modal riêng (có reCAPTCHA riêng) */}
                    <div className="profile-input-group">
                        <label>Mật khẩu</label>
                        <button
                            type="button"
                            className="profile-pwd-open"
                            onClick={() => setShowPasswordModal(true)}
                        >
                            Đổi mật khẩu
                        </button>
                    </div>

                    {/* Nút Cập Nhật Thông Tin */}
                    {saveNote && <p className="profile-save-note" role="status">{saveNote}</p>}
                    <div className="profile-submit-wrap">
                        <button type="submit" className="profile-submit-btn" disabled={saving}>
                            {saving ? 'Đang lưu...' : 'Cập Nhật Thông Tin'}
                        </button>
                    </div>
                </div>
            </form>

            {showPasswordModal && (
                <ChangePasswordModal accountId={user.accountID} onClose={() => setShowPasswordModal(false)} />
            )}
        </section>
    );
};

export default ProfileForm;
