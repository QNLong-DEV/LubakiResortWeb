import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import RecaptchaBox from '../../guest/components/RecaptchaBox';
import { Icon } from '../components/Icon';

const RecaptchaWidget = RecaptchaBox as unknown as React.ForwardRefExoticComponent<
  { onChange: (token: string) => void; className?: string } & React.RefAttributes<{ reset: () => void }>
>;
import { Badge, Button } from '../components/UI';
import { ACCOUNT_STATUS, statusMeta } from '../statuses';
import { ManagerAccount } from '../types';
import {
  API_URL,
  getErrorMessage,
  getManagerAvatarUrl,
  getManagerDisplayName,
  PASSWORD_PATTERN,
} from '../utils/managerAuth';

const AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const AVATAR_MAX_BYTES = 2 * 1024 * 1024;

interface ProfileScreenProps {
  account: ManagerAccount;
  onAccountUpdated: (updated: ManagerAccount) => void;
  toast: (msg: string) => void;
}

interface ProfileFormState {
  firstName: string;
  lastName: string;
  username: string;
  gender: string;
  birthDay: string;
  birthMonth: string;
  birthYear: string;
  email: string;
  phone: string;
}

interface PasswordFormState {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const EMPTY_PASSWORD_FORM: PasswordFormState = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};

interface CreateManagerFormState {
  userName: string;
  passWord: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  gender: string;
}

const EMPTY_CREATE_MANAGER_FORM: CreateManagerFormState = {
  userName: '',
  passWord: '',
  confirmPassword: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  gender: 'MALE',
};

// Ghép ngày sinh thành yyyy-MM-dd; trả về null nếu ngày không tồn tại (vd 31/02) hoặc ở tương lai
function toDateBorn(year: string, month: string, day: string): string | null {
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  const isRealDate =
    date.getFullYear() === Number(year) &&
    date.getMonth() === Number(month) - 1 &&
    date.getDate() === Number(day);
  if (!isRealDate || date >= new Date()) return null;
  return `${year}-${month}-${day}`;
}

function splitDateBorn(dateBorn?: string | null): [string, string, string] {
  const raw = dateBorn ? dateBorn.split('T')[0] : '';
  const parts = raw.split('-');
  if (parts.length === 3 && parts[0] && parts[1] && parts[2]) {
    return [parts[0], parts[1].padStart(2, '0'), parts[2].padStart(2, '0')];
  }
  return ['1990', '01', '01'];
}

function buildInitialForm(account: ManagerAccount): ProfileFormState {
  const [birthYear, birthMonth, birthDay] = splitDateBorn(account.dateBorn);
  return {
    firstName: account.firstName ?? '',
    lastName: account.lastName ?? '',
    username: account.userName ?? '',
    gender: account.gender ?? '',
    birthDay,
    birthMonth,
    birthYear,
    email: account.email ?? '',
    phone: account.phone ?? '',
  };
}

function validateProfile(form: ProfileFormState): string {
  if (!form.firstName.trim() || !form.lastName.trim()) {
    return 'Vui lòng nhập đủ họ và tên.';
  }
  if (!form.email.trim()) {
    return 'Vui lòng nhập email.';
  }
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
    return 'Email không đúng định dạng.';
  }
  if (form.phone.trim() && !/^0\d{9}$/.test(form.phone.trim())) {
    return 'Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0.';
  }
  if (!toDateBorn(form.birthYear, form.birthMonth, form.birthDay)) {
    return 'Ngày sinh không hợp lệ.';
  }
  return '';
}

function validatePassword(form: PasswordFormState): string {
  if (!form.currentPassword) {
    return 'Vui lòng nhập mật khẩu hiện tại.';
  }
  if (!PASSWORD_PATTERN.test(form.newPassword)) {
    return 'Mật khẩu mới phải có từ 9 đến 100 ký tự, gồm chữ hoa, chữ thường, chữ số và ký tự đặc biệt.';
  }
  if (form.newPassword !== form.confirmPassword) {
    return 'Mật khẩu nhập lại không khớp.';
  }
  if (form.newPassword === form.currentPassword) {
    return 'Mật khẩu mới phải khác mật khẩu hiện tại.';
  }
  return '';
}

function formatCreatedAt(value?: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function validateCreateManager(form: CreateManagerFormState): string {
  if (!form.userName.trim()) {
    return 'Vui lòng nhập tên đăng nhập.';
  }
  if (!form.firstName.trim() || !form.lastName.trim()) {
    return 'Vui lòng nhập đủ họ và tên.';
  }
  if (!form.email.trim() || !/^\S+@\S+\.\S+$/.test(form.email.trim())) {
    return 'Email không đúng định dạng.';
  }
  if (form.phone.trim() && !/^0\d{9}$/.test(form.phone.trim())) {
    return 'Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0.';
  }
  if (!PASSWORD_PATTERN.test(form.passWord)) {
    return 'Mật khẩu phải có từ 9 đến 100 ký tự, gồm chữ hoa, chữ thường, chữ số và ký tự đặc biệt.';
  }
  if (form.passWord !== form.confirmPassword) {
    return 'Mật khẩu nhập lại không khớp.';
  }
  return '';
}

function PasswordField({
  id,
  label,
  placeholder,
  value,
  onChange,
  visible,
  onToggle,
  autoComplete,
}: {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  visible: boolean;
  onToggle: () => void;
  autoComplete: string;
}) {
  return (
    <div className="admin-profile-field">
      <label htmlFor={id}>{label}</label>
      <div className="admin-pwd-wrapper">
        <input
          type={visible ? 'text' : 'password'}
          id={id}
          name={id}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
        />
        <button
          type="button"
          className="admin-pwd-toggle"
          onClick={onToggle}
          aria-label={visible ? `Ẩn ${label.toLowerCase()}` : `Hiện ${label.toLowerCase()}`}
          title={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
        >
          <Icon name="eye" size={16} />
        </button>
      </div>
    </div>
  );
}

export function ProfileScreen({ account, onAccountUpdated, toast }: ProfileScreenProps) {
  // State cho form thông tin cá nhân
  const [formData, setFormData] = useState<ProfileFormState>(() => buildInitialForm(account));
  const [saveNote, setSaveNote] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  // State cho avatar
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const [avatarNote, setAvatarNote] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // State cho modal đổi mật khẩu
  const [showPwdModal, setShowPwdModal] = useState(false);
  const [pwdForm, setPwdForm] = useState<PasswordFormState>(EMPTY_PASSWORD_FORM);
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});
  const [pwdError, setPwdError] = useState('');
  const [savingPwd, setSavingPwd] = useState(false);
  const [captchaToken, setCaptchaToken] = useState('');
  const captchaRef = useRef<{ reset: () => void } | null>(null);

  // State cho modal tạo tài khoản quản lý
  const [showCreateMgrModal, setShowCreateMgrModal] = useState(false);
  const [createMgrForm, setCreateMgrForm] = useState<CreateManagerFormState>(EMPTY_CREATE_MANAGER_FORM);
  const [createMgrError, setCreateMgrError] = useState('');
  const [creatingMgr, setCreatingMgr] = useState(false);

  // Đồng bộ form khi tài khoản được tải lại từ backend
  useEffect(() => {
    setFormData(buildInitialForm(account));
  }, [
    account.accountID,
    account.firstName,
    account.lastName,
    account.userName,
    account.gender,
    account.dateBorn,
    account.email,
    account.phone,
  ]);

  const avatarUrl = getManagerAvatarUrl(account);
  const displayName = getManagerDisplayName(account);
  const statusInfo = statusMeta(ACCOUNT_STATUS, account.status || 'ACTIVE');

  const currentYear = new Date().getFullYear();
  const days = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0'));
  const months = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'));
  const years = Array.from({ length: 100 }, (_, i) => String(currentYear - i));

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePwdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPwdForm((prev) => ({ ...prev, [name]: value }));
  };

  const togglePassword = (field: string) => {
    setVisiblePasswords((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const openPasswordModal = () => {
    setPwdForm(EMPTY_PASSWORD_FORM);
    setVisiblePasswords({});
    setPwdError('');
    setCaptchaToken('');
    captchaRef.current?.reset();
    setShowPwdModal(true);
  };

  const closePasswordModal = () => {
    if (savingPwd) return;
    setShowPwdModal(false);
    setPwdForm(EMPTY_PASSWORD_FORM);
    setPwdError('');
    setCaptchaToken('');
    captchaRef.current?.reset();
  };

  const openCreateManagerModal = () => {
    setCreateMgrForm(EMPTY_CREATE_MANAGER_FORM);
    setCreateMgrError('');
    setShowCreateMgrModal(true);
  };

  const closeCreateManagerModal = () => {
    if (creatingMgr) return;
    setShowCreateMgrModal(false);
    setCreateMgrForm(EMPTY_CREATE_MANAGER_FORM);
    setCreateMgrError('');
  };

  const handleCreateMgrChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setCreateMgrForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmitCreateManager = async (e: React.FormEvent) => {
    e.preventDefault();
    const error = validateCreateManager(createMgrForm);
    if (error) {
      setCreateMgrError(error);
      return;
    }

    setCreatingMgr(true);
    setCreateMgrError('');
    try {
      await axios.post(`${API_URL}/manager/profile/managers`, {
        userName: createMgrForm.userName.trim(),
        passWord: createMgrForm.passWord,
        firstName: createMgrForm.firstName.trim(),
        lastName: createMgrForm.lastName.trim(),
        email: createMgrForm.email.trim(),
        phone: createMgrForm.phone.trim() || null,
        gender: createMgrForm.gender || 'MALE',
      });
      setShowCreateMgrModal(false);
      setCreateMgrForm(EMPTY_CREATE_MANAGER_FORM);
      toast(`Đã tạo tài khoản quản lý "${createMgrForm.userName.trim()}"`);
    } catch (err) {
      setCreateMgrError(getErrorMessage(err, 'Không thể tạo tài khoản quản lý, vui lòng thử lại.'));
    } finally {
      setCreatingMgr(false);
    }
  };

  // Tải ảnh đại diện
  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!AVATAR_TYPES.includes(file.type)) {
      setAvatarNote({ type: 'error', text: 'Ảnh đại diện chỉ nhận định dạng JPG, PNG hoặc WEBP.' });
      return;
    }
    if (file.size > AVATAR_MAX_BYTES) {
      setAvatarNote({ type: 'error', text: 'Ảnh tải lên tối đa 2MB.' });
      return;
    }

    setUploadingAvatar(true);
    setAvatarNote(null);
    try {
      const payload = new FormData();
      payload.append('file', file);
      const { data } = await axios.post<ManagerAccount>(
        `${API_URL}/auth/profile/${account.accountID}/avatar`,
        payload
      );
      onAccountUpdated(data);
      setAvatarNote({ type: 'success', text: 'Đã cập nhật ảnh đại diện.' });
      toast('Đã cập nhật ảnh đại diện');
    } catch (err) {
      setAvatarNote({
        type: 'error',
        text: getErrorMessage(err, 'Không thể tải ảnh lên, vui lòng thử lại.'),
      });
    } finally {
      setUploadingAvatar(false);
    }
  };

  // Lưu thông tin cá nhân
  const handleSubmitProfile = async (e: React.FormEvent) => {
    e.preventDefault();

    const error = validateProfile(formData);
    if (error) {
      setSaveNote({ type: 'error', text: error });
      return;
    }

    setSaving(true);
    setSaveNote(null);
    try {
      const { data } = await axios.put<ManagerAccount>(
        `${API_URL}/manager/profile/${account.accountID}`,
        {
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          phone: formData.phone.trim() || null,
          email: formData.email.trim(),
          dateBorn: toDateBorn(formData.birthYear, formData.birthMonth, formData.birthDay),
          gender: formData.gender || null,
        }
      );
      onAccountUpdated(data);
      setSaveNote({ type: 'success', text: 'Đã lưu thông tin cá nhân.' });
      toast('Đã cập nhật thông tin cá nhân');
    } catch (err) {
      setSaveNote({
        type: 'error',
        text: getErrorMessage(err, 'Không thể lưu thông tin, vui lòng thử lại.'),
      });
    } finally {
      setSaving(false);
    }
  };

  // Xác nhận đổi mật khẩu trong modal
  const handleSubmitPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    const error = validatePassword(pwdForm);
    if (error) {
      setPwdError(error);
      return;
    }

    if (!captchaToken) {
      setPwdError('Vui lòng xác nhận "Tôi không phải người máy".');
      return;
    }

    setSavingPwd(true);
    setPwdError('');
    try {
      await axios.post(
        `${API_URL}/manager/profile/${account.accountID}/change-password`,
        {
          oldPassword: pwdForm.currentPassword,
          newPassword: pwdForm.newPassword,
        },
        {
          headers: {
            'X-Recaptcha-Token': captchaToken,
          },
        },
      );
      setShowPwdModal(false);
      setPwdForm(EMPTY_PASSWORD_FORM);
      setCaptchaToken('');
      toast('Đổi mật khẩu thành công');
    } catch (err) {
      setPwdError(getErrorMessage(err, 'Không thể đổi mật khẩu, vui lòng thử lại.'));
      setCaptchaToken('');
      captchaRef.current?.reset();
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div className="stack">
      {/* Header giống bên khách hàng: lời chào + ngày hiện tại */}
      <div className="welcome">
        <div>
          <p className="eyebrow">HỒ SƠ QUẢN TRỊ VIÊN</p>
          <h2>Xin chào, {displayName}</h2>
          <p>{new Date().toLocaleDateString('vi-VN', { dateStyle: 'full' })}</p>
        </div>

        <div className="admin-profile-badges">
          <Badge tone={statusInfo.tone}>{statusInfo.label}</Badge>
          <span className="date-chip">
            <Icon name="user" size={14} />
            Quản lý hệ thống
          </span>
        </div>
      </div>

      {/* Form Card thông tin cá nhân */}
      <section className="card admin-profile-card">
        {/* Khu vực Avatar */}
        <div className="admin-profile-avatar-section">
          <div className="admin-profile-avatar-circle">
            {avatarUrl ? (
              <img src={avatarUrl} alt="Ảnh đại diện" className="admin-profile-avatar-img" />
            ) : (
              <svg viewBox="0 0 100 100" className="admin-profile-avatar-svg" aria-hidden="true">
                <circle cx="50" cy="36" r="16" fill="none" stroke="currentColor" strokeWidth="2.2" />
                <path
                  d="M22 86 C22 64, 78 64, 78 86"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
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
            className="admin-profile-avatar-edit"
            onClick={() => avatarInputRef.current?.click()}
            disabled={uploadingAvatar}
          >
            {uploadingAvatar ? 'Đang tải ảnh...' : 'Chỉnh sửa'}
          </button>
          <small className="admin-profile-avatar-hint">JPG, PNG hoặc WEBP · Tối đa 2MB</small>

          {avatarNote && (
            <p className={`admin-profile-note ${avatarNote.type}`} role="status">
              {avatarNote.text}
            </p>
          )}
        </div>

        {/* Biểu mẫu 2 cột */}
        <form onSubmit={handleSubmitProfile} className="admin-profile-grid">
          {/* Cột Trái */}
          <div className="admin-profile-col">
            <div className="admin-profile-field">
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

            <div className="admin-profile-field">
              <label htmlFor="username">Tên tài khoản</label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                readOnly
              />
            </div>

            <div className="admin-profile-field">
              <label htmlFor="gender">Giới tính</label>
              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
              >
                <option value="MALE">Nam</option>
                <option value="FEMALE">Nữ</option>
                <option value="OTHER">Khác</option>
              </select>
            </div>

            <div className="admin-profile-dob-row">
              <div className="admin-profile-dob-item">
                <label htmlFor="birthDay">Ngày sinh</label>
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
              </div>

              <div className="admin-profile-dob-item">
                <label htmlFor="birthMonth">Tháng</label>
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
              </div>

              <div className="admin-profile-dob-item dob-year">
                <label htmlFor="birthYear">Năm</label>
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
              </div>
            </div>
          </div>

          {/* Cột Phải */}
          <div className="admin-profile-col">
            <div className="admin-profile-field">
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

            <div className="admin-profile-field">
              <label htmlFor="phone">Số điện thoại</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="09xxxxxxxx"
                autoComplete="tel"
              />
            </div>

            <div className="admin-profile-field">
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

            <div className="admin-account-meta">
              <div>
                <span>Mã tài khoản</span>
                <b>QL-{account.accountID}</b>
              </div>
              <div>
                <span>Vai trò</span>
                <b>Quản lý ({account.role})</b>
              </div>
              <div>
                <span>Ngày tham gia</span>
                <b>{formatCreatedAt(account.createdAt)}</b>
              </div>
            </div>
          </div>

          {/* Hàng nút hành động dưới cùng */}
          <div className="admin-profile-footer">
            <div className="admin-profile-footer-left">
              <Button tone="secondary" onClick={openPasswordModal}>
                Đổi mật khẩu
              </Button>
              <Button tone="secondary" icon="plus" onClick={openCreateManagerModal}>
                Thêm tài khoản quản lý
              </Button>
              {saveNote && (
                <p className={`admin-profile-note ${saveNote.type}`} role="status">
                  {saveNote.text}
                </p>
              )}
            </div>

            <Button type="submit" tone="primary" disabled={saving}>
              {saving ? 'Đang lưu...' : 'Cập Nhật Thông Tin'}
            </Button>
          </div>
        </form>
      </section>

      {/* Modal Đổi mật khẩu: chỉ hiện khi bấm nút "Đổi mật khẩu" */}
      {showPwdModal && (
        <div className="overlay" onClick={closePasswordModal}>
          <div
            className="modal admin-pwd-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <header>
              <div>
                <p>BẢO MẬT TÀI KHOẢN</p>
                <h2>Đổi mật khẩu</h2>
              </div>
              <button
                type="button"
                className="close"
                onClick={closePasswordModal}
                aria-label="Đóng"
              >
                ×
              </button>
            </header>

            <form onSubmit={handleSubmitPassword}>
              <div className="admin-pwd-modal-body">
                <PasswordField
                  id="currentPassword"
                  label="Mật khẩu hiện tại"
                  placeholder="Nhập mật khẩu hiện tại"
                  value={pwdForm.currentPassword}
                  onChange={handlePwdChange}
                  visible={Boolean(visiblePasswords.currentPassword)}
                  onToggle={() => togglePassword('currentPassword')}
                  autoComplete="current-password"
                />

                <PasswordField
                  id="newPassword"
                  label="Mật khẩu mới"
                  placeholder="Nhập mật khẩu mới"
                  value={pwdForm.newPassword}
                  onChange={handlePwdChange}
                  visible={Boolean(visiblePasswords.newPassword)}
                  onToggle={() => togglePassword('newPassword')}
                  autoComplete="new-password"
                />
                {pwdForm.newPassword && !PASSWORD_PATTERN.test(pwdForm.newPassword) && (
                  <small style={{ color: '#dc2626', fontSize: 12 }}>
                    Cần 9–100 ký tự, có chữ hoa, chữ thường, số và ký tự đặc biệt.
                  </small>
                )}

                <PasswordField
                  id="confirmPassword"
                  label="Nhập lại mật khẩu mới"
                  placeholder="Nhập lại mật khẩu mới"
                  value={pwdForm.confirmPassword}
                  onChange={handlePwdChange}
                  visible={Boolean(visiblePasswords.confirmPassword)}
                  onToggle={() => togglePassword('confirmPassword')}
                  autoComplete="new-password"
                />
                {pwdForm.confirmPassword && pwdForm.confirmPassword !== pwdForm.newPassword && (
                  <small style={{ color: '#dc2626', fontSize: 12 }}>
                    Mật khẩu nhập lại chưa khớp.
                  </small>
                )}

                <small className="admin-pwd-hint">
                  Mật khẩu từ 9–100 ký tự, gồm chữ hoa, chữ thường, chữ số và ký tự đặc biệt.
                </small>

                <RecaptchaWidget ref={captchaRef} onChange={setCaptchaToken} />

                {pwdError && (
                  <p className="admin-profile-note error" role="alert">
                    {pwdError}
                  </p>
                )}
              </div>

              <footer>
                <Button tone="secondary" onClick={closePasswordModal} disabled={savingPwd}>
                  Hủy
                </Button>
                <Button type="submit" tone="primary" disabled={savingPwd}>
                  {savingPwd ? 'Đang xử lý...' : 'Xác nhận'}
                </Button>
              </footer>
            </form>
          </div>
        </div>
      )}

      {/* Modal Tạo tài khoản quản lý */}
      {showCreateMgrModal && (
        <div className="overlay" onClick={closeCreateManagerModal}>
          <div
            className="modal admin-pwd-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <header>
              <div>
                <p>QUẢN TRỊ HỆ THỐNG</p>
                <h2>Thêm tài khoản quản lý</h2>
              </div>
              <button
                type="button"
                className="close"
                onClick={closeCreateManagerModal}
                aria-label="Đóng"
              >
                ×
              </button>
            </header>

            <form onSubmit={handleSubmitCreateManager}>
              <div className="admin-pwd-modal-body">
                <div className="admin-profile-field">
                  <label htmlFor="mgrUserName">Tên đăng nhập</label>
                  <input
                    type="text"
                    id="mgrUserName"
                    name="userName"
                    placeholder="Ví dụ: manager2"
                    value={createMgrForm.userName}
                    onChange={handleCreateMgrChange}
                    autoComplete="username"
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="admin-profile-field">
                    <label htmlFor="mgrFirstName">Họ</label>
                    <input
                      type="text"
                      id="mgrFirstName"
                      name="firstName"
                      placeholder="Nguyễn"
                      value={createMgrForm.firstName}
                      onChange={handleCreateMgrChange}
                    />
                  </div>
                  <div className="admin-profile-field">
                    <label htmlFor="mgrLastName">Tên</label>
                    <input
                      type="text"
                      id="mgrLastName"
                      name="lastName"
                      placeholder="Văn A"
                      value={createMgrForm.lastName}
                      onChange={handleCreateMgrChange}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="admin-profile-field">
                    <label htmlFor="mgrEmail">Email</label>
                    <input
                      type="email"
                      id="mgrEmail"
                      name="email"
                      placeholder="manager@lubaki.vn"
                      value={createMgrForm.email}
                      onChange={handleCreateMgrChange}
                    />
                  </div>
                  <div className="admin-profile-field">
                    <label htmlFor="mgrPhone">Số điện thoại</label>
                    <input
                      type="tel"
                      id="mgrPhone"
                      name="phone"
                      placeholder="09xxxxxxxx"
                      value={createMgrForm.phone}
                      onChange={handleCreateMgrChange}
                    />
                  </div>
                </div>

                <div className="admin-profile-field">
                  <label htmlFor="mgrGender">Giới tính</label>
                  <select
                    id="mgrGender"
                    name="gender"
                    value={createMgrForm.gender}
                    onChange={handleCreateMgrChange}
                  >
                    <option value="MALE">Nam</option>
                    <option value="FEMALE">Nữ</option>
                    <option value="OTHER">Khác</option>
                  </select>
                </div>

                <PasswordField
                  id="passWord"
                  label="Mật khẩu"
                  placeholder="Nhập mật khẩu"
                  value={createMgrForm.passWord}
                  onChange={handleCreateMgrChange}
                  visible={Boolean(visiblePasswords.mgrPassWord)}
                  onToggle={() => togglePassword('mgrPassWord')}
                  autoComplete="new-password"
                />

                <PasswordField
                  id="confirmPassword"
                  label="Nhập lại mật khẩu"
                  placeholder="Nhập lại mật khẩu"
                  value={createMgrForm.confirmPassword}
                  onChange={handleCreateMgrChange}
                  visible={Boolean(visiblePasswords.mgrConfirmPassword)}
                  onToggle={() => togglePassword('mgrConfirmPassword')}
                  autoComplete="new-password"
                />

                <small className="admin-pwd-hint">
                  Mật khẩu từ 9–100 ký tự, gồm chữ hoa, chữ thường, chữ số và ký tự đặc biệt.
                </small>

                {createMgrError && (
                  <p className="admin-profile-note error" role="alert">
                    {createMgrError}
                  </p>
                )}
              </div>

              <footer>
                <Button tone="secondary" onClick={closeCreateManagerModal} disabled={creatingMgr}>
                  Hủy
                </Button>
                <Button type="submit" tone="primary" disabled={creatingMgr}>
                  {creatingMgr ? 'Đang tạo...' : 'Tạo tài khoản'}
                </Button>
              </footer>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
