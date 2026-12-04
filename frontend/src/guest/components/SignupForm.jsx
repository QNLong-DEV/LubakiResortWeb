import React, { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { register } from '../utils/authStore';
import { getErrorMessage } from '../api/client';
import RecaptchaBox from './RecaptchaBox';
import { EyeIcon } from './common/Icons';
import { PASSWORD_MESSAGE, PASSWORD_PATTERN, PHONE_MESSAGE, PHONE_PATTERN, normalizePhone } from '../utils/validators';
import '../styles/SignupForm.css';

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
    const [captchaToken, setCaptchaToken] = useState(null);
    const captchaRef = useRef(null);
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
        // Khớp với RegisterRequest.phone (PhonePolicy) ở backend
        if (!PHONE_PATTERN.test(normalizePhone(form.phone))) {
            return PHONE_MESSAGE;
        }
        // Khớp với PasswordPolicy của backend (tài liệu mục 2.3.2): từ 9 đến 100 ký tự,
        // có chữ hoa, chữ thường, chữ số và ký tự đặc biệt
        if (!PASSWORD_PATTERN.test(form.password)) {
            return PASSWORD_MESSAGE;
        }
        if (form.password !== form.confirmPassword) {
            return 'Mật khẩu nhập lại không khớp.';
        }
        if (!captchaToken) {
            return 'Vui lòng tick ô "Tôi không phải người máy".';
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
                phone: normalizePhone(form.phone),
                email: form.email.trim(),
                dateBorn: form.dateBorn || null,
                gender: form.gender || null,
            }, captchaToken);
            navigate(from?.pathname ?? '/home', { replace: true, state: from?.state });
        } catch (err) {
            // Backend gửi kèm lý do (trùng tên tài khoản / email, reCAPTCHA sai...), có thì hiện đúng câu đó
            setError(
                err.response
                    ? getErrorMessage(err, 'Không tạo được tài khoản. Tên tài khoản hoặc email có thể đã được sử dụng.')
                    : 'Không kết nối được máy chủ. Vui lòng thử lại sau.'
            );
            // Token reCAPTCHA chỉ dùng được 1 lần: bắt tick lại trước lần gửi tiếp theo
            captchaRef.current?.reset();
        } finally {
            setIsSubmitting(false);
        }
    };

    // Một ô nhập: nhãn ở trên, "Tùy chọn" hiện nhỏ cạnh nhãn với ô không bắt buộc
    const textField = (name, label, placeholder, { type = 'text', optional = false, autoComplete } = {}) => (
        <div className="signup-input-group">
            <label htmlFor={name}>
                {label}
                {optional && <span className="signup-optional">Tùy chọn</span>}
            </label>
            <div className="signup-input-field">
                <input
                    type={type}
                    id={name}
                    name={name}
                    placeholder={placeholder}
                    value={form[name]}
                    onChange={handleChange}
                    autoComplete={autoComplete}
                />
            </div>
        </div>
    );

    const passwordField = (name, label, placeholder, isShown, setIsShown) => (
        <div className="signup-input-group">
            <label htmlFor={name}>{label}</label>
            <div className="signup-input-field">
                <input
                    type={isShown ? 'text' : 'password'}
                    id={name}
                    name={name}
                    placeholder={placeholder}
                    value={form[name]}
                    onChange={handleChange}
                    autoComplete="new-password"
                />
                <button
                    type="button"
                    className="signup-btn-toggle-pwd"
                    onClick={() => setIsShown(!isShown)}
                    aria-label={isShown ? `Ẩn ${label.toLowerCase()}` : `Hiện ${label.toLowerCase()}`}
                >
                    <EyeIcon />
                </button>
            </div>
        </div>
    );

    return (
        <div className="signup-form-wrapper">
            {/* Tiêu đề */}
            <div className="signup-brand-header">
                <span className="signup-brand-title">Lubaki Resort</span>
                <h1 className="signup-page-title">Đăng ký</h1>
                <p className="signup-page-sub">Tạo tài khoản để đặt phòng và theo dõi đơn của bạn.</p>
            </div>

            <form onSubmit={handleSubmit} className="signup-form" noValidate>
                {/* Thông tin cá nhân: xếp từng cặp ô trên một hàng */}
                <p className="signup-section-title">Thông tin cá nhân</p>
                <div className="signup-row">
                    {textField('firstName', 'Họ', 'Nhập họ', { autoComplete: 'family-name' })}
                    {textField('lastName', 'Tên', 'Nhập tên', { autoComplete: 'given-name' })}
                </div>
                <div className="signup-row">
                    {textField('phone', 'Số điện thoại', '0xxxxxxxxx', { type: 'tel', autoComplete: 'tel' })}
                    {textField('email', 'Email', 'ban@email.com', { type: 'email', autoComplete: 'email' })}
                </div>
                <div className="signup-row">
                    {textField('dateBorn', 'Ngày sinh', '', { type: 'date', optional: true, autoComplete: 'bday' })}
                    <div className="signup-input-group">
                        <label htmlFor="gender">
                            Giới tính<span className="signup-optional">Tùy chọn</span>
                        </label>
                        <div className="signup-input-field">
                            <select id="gender" name="gender" value={form.gender} onChange={handleChange}>
                                <option value="">Chọn giới tính</option>
                                <option value="MALE">Nam</option>
                                <option value="FEMALE">Nữ</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Tài khoản đăng nhập */}
                <p className="signup-section-title">Tài khoản</p>
                {textField('userName', 'Tên tài khoản', 'Nhập tên tài khoản', { autoComplete: 'username' })}
                <div className="signup-row">
                    {passwordField('password', 'Mật khẩu', 'Nhập mật khẩu', showPassword, setShowPassword)}
                    {passwordField('confirmPassword', 'Nhập lại mật khẩu', 'Nhập lại mật khẩu', showConfirmPassword, setShowConfirmPassword)}
                </div>
                <span className="signup-helper-text">Mật khẩu từ 9 ký tự, gồm chữ hoa, chữ thường, chữ số và ký tự đặc biệt.</span>

                {/* reCAPTCHA thật của Google: tick xong mới tạo tài khoản được */}
                <RecaptchaBox ref={captchaRef} onChange={setCaptchaToken} />

                {error && <p className="signup-error" role="alert">{error}</p>}

                <button type="submit" className="signup-btn-submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Đang tạo tài khoản...' : 'Tạo tài khoản'}
                </button>

                <p className="login-prompt">
                    Đã có tài khoản? <Link to="/login" state={{ from }} className="login-link">Đăng nhập</Link>
                </p>
            </form>
        </div>
    );
};

export default SignupForm;
