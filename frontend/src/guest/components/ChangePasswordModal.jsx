import React, { useEffect, useRef, useState } from 'react';
import { changePassword } from '../utils/authStore';
import { getErrorMessage } from '../api/client';
import RecaptchaBox from './RecaptchaBox';
import { EyeIcon } from './common/Icons';
import { PASSWORD_PATTERN } from '../utils/validators';
import '../styles/ChangePasswordModal.css';

const EMPTY = { currentPassword: '', password: '', confirmPassword: '' };

// Kiểm tra giống ChangePasswordRequest / PasswordPolicy ở backend để báo lỗi ngay
const validate = (form) => {
    if (!form.currentPassword) return 'Vui lòng nhập mật khẩu hiện tại.';
    if (!PASSWORD_PATTERN.test(form.password)) {
        return 'Mật khẩu mới phải có từ 9 đến 100 ký tự, gồm chữ hoa, chữ thường, chữ số và ký tự đặc biệt.';
    }
    if (form.password !== form.confirmPassword) return 'Mật khẩu nhập lại không khớp.';
    if (form.password === form.currentPassword) return 'Mật khẩu mới phải khác mật khẩu hiện tại.';
    return '';
};

const PasswordInput = ({ id, label, value, onChange, visible, onToggle, autoComplete, inputRef }) => (
    <div className="cpw-field">
        <label htmlFor={id}>{label}</label>
        <div className="cpw-input-wrap">
            <input
                ref={inputRef}
                type={visible ? 'text' : 'password'}
                id={id}
                name={id}
                value={value}
                onChange={onChange}
                autoComplete={autoComplete}
            />
            <button
                type="button"
                className="cpw-eye"
                onClick={onToggle}
                aria-label={visible ? `Ẩn ${label.toLowerCase()}` : `Hiện ${label.toLowerCase()}`}
            >
                <EyeIcon />
            </button>
        </div>
    </div>
);

/**
 * Modal đổi mật khẩu (UC10), có reCAPTCHA riêng.
 * Đổi thành công thì hiện thông báo trong modal, khách tự bấm Đóng.
 */
const ChangePasswordModal = ({ accountId, onClose }) => {
    const [form, setForm] = useState(EMPTY);
    const [visible, setVisible] = useState({});
    const [captchaToken, setCaptchaToken] = useState(null);
    const [error, setError] = useState('');
    const [done, setDone] = useState(false);
    const [saving, setSaving] = useState(false);
    const captchaRef = useRef(null);
    const firstInputRef = useRef(null);

    // Mở modal thì đặt con trỏ vào ô đầu tiên
    useEffect(() => {
        firstInputRef.current?.focus();
    }, []);

    // Bấm Esc để đóng (trừ khi đang lưu)
    useEffect(() => {
        const onKey = (e) => {
            if (e.key === 'Escape' && !saving) onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose, saving]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const toggle = (name) => setVisible((prev) => ({ ...prev, [name]: !prev[name] }));

    const handleSubmit = async (e) => {
        e.preventDefault();

        const validationError = validate(form);
        if (validationError) {
            setError(validationError);
            return;
        }
        if (!captchaToken) {
            setError('Vui lòng tick ô "Tôi không phải người máy".');
            return;
        }

        // Token reCAPTCHA chỉ dùng được 1 lần: lấy ra rồi reset ô tick, lỗi thì khách tick lại
        const token = captchaToken;
        captchaRef.current?.reset();

        setSaving(true);
        setError('');
        try {
            await changePassword(accountId, form.currentPassword, form.password, token);
            setForm(EMPTY);
            setDone(true);
        } catch (err) {
            // Backend trả 400 khi mật khẩu hiện tại sai, mật khẩu mới không hợp lệ hoặc reCAPTCHA sai
            setError(getErrorMessage(err, 'Không đổi được mật khẩu, vui lòng thử lại.'));
        } finally {
            setSaving(false);
        }
    };

    const closeOnBackdrop = (e) => {
        if (e.target === e.currentTarget && !saving) onClose();
    };

    return (
        <div className="cpw-backdrop" onMouseDown={closeOnBackdrop}>
            <div className="cpw-modal" role="dialog" aria-modal="true" aria-labelledby="cpw-title">
                <div className="cpw-head">
                    <h2 id="cpw-title" className="cpw-title">Đổi mật khẩu</h2>
                    <button type="button" className="cpw-close" onClick={onClose} disabled={saving} aria-label="Đóng">×</button>
                </div>

                {done ? (
                    <div className="cpw-done">
                        <p className="cpw-done-text" role="status">Đổi mật khẩu thành công. Lần đăng nhập sau hãy dùng mật khẩu mới.</p>
                        <button type="button" className="cpw-btn-primary" onClick={onClose}>Đóng</button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} noValidate>
                        <PasswordInput
                            id="currentPassword"
                            label="Mật khẩu hiện tại"
                            value={form.currentPassword}
                            onChange={handleChange}
                            visible={visible.currentPassword}
                            onToggle={() => toggle('currentPassword')}
                            autoComplete="current-password"
                            inputRef={firstInputRef}
                        />
                        <PasswordInput
                            id="password"
                            label="Mật khẩu mới"
                            value={form.password}
                            onChange={handleChange}
                            visible={visible.password}
                            onToggle={() => toggle('password')}
                            autoComplete="new-password"
                        />
                        <p className="cpw-hint">Từ 9 ký tự, gồm chữ hoa, chữ thường, chữ số và ký tự đặc biệt.</p>
                        <PasswordInput
                            id="confirmPassword"
                            label="Nhập lại mật khẩu mới"
                            value={form.confirmPassword}
                            onChange={handleChange}
                            visible={visible.confirmPassword}
                            onToggle={() => toggle('confirmPassword')}
                            autoComplete="new-password"
                        />

                        <RecaptchaBox ref={captchaRef} onChange={setCaptchaToken} />

                        {error && <p className="cpw-error" role="alert">{error}</p>}

                        <div className="cpw-actions">
                            <button type="button" className="cpw-btn-ghost" onClick={onClose} disabled={saving}>Hủy</button>
                            <button type="submit" className="cpw-btn-primary" disabled={saving}>
                                {saving ? 'Đang đổi...' : 'Đổi mật khẩu'}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export default ChangePasswordModal;
