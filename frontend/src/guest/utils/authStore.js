import axios from 'axios';
import { API_URL } from '../api/client';
import {
    getAccessToken,
    refreshAccessToken,
    setAccessToken,
    setSessionRefreshedHandler,
    setUnauthorizedHandler,
} from '../../shared/httpAuth';
import { disconnectChat } from '../../shared/chatSocket';
import { createLocalStore } from './localStore';

// Giữ export cũ để các file đang import API_URL từ authStore vẫn chạy
export { API_URL };

const sessionStore = createLocalStore('lubaki_session', null, sessionStorage);

export const useCurrentUser = sessionStore.useValue;
export const logout = () => {
    // Luôn gọi logout để backend xóa cookie refresh token, kể cả khi access token đã hết hạn
    axios.post(`${API_URL}/auth/logout`, null, { withCredentials: true }).catch(() => {});
    disconnectChat();
    setAccessToken(null);
    sessionStore.set(null);
};

setUnauthorizedHandler(() => sessionStore.set(null));

// Dữ liệu mẫu lưu họ ở firstName và tên ở lastName
export const getDisplayName = (user) =>
    [user.firstName, user.lastName].filter(Boolean).join(' ') || user.userName;

// Token reCAPTCHA gửi trong header, backend (RecaptchaService) kiểm tra với Google trước khi xử lý
// withCredentials để trình duyệt nhận cookie refresh token (HttpOnly) backend trả về
const captchaHeaders = (captchaToken) => ({
    headers: { 'X-Recaptcha-Token': captchaToken ?? '' },
    withCredentials: true,
});

const saveAuthSession = (data) => {
    const { accessToken, tokenType, expiresIn, ...user } = data;
    setAccessToken(accessToken);
    sessionStore.set(user);
    return user;
};

setSessionRefreshedHandler(saveAuthSession);

/**
 * Khôi phục phiên khi mở trang: tab mới hoặc mở lại trình duyệt chưa có access token
 * thì dùng cookie refresh token để xin lại. Không có cookie (chưa đăng nhập) thì bỏ qua.
 */
export const restoreSession = async () => {
    if (getAccessToken() && sessionStore.get()) return;
    try {
        await refreshAccessToken();
    } catch {
        setAccessToken(null);
        sessionStore.set(null);
    }
};

export const login = async (userName, passWord, captchaToken) => {
    const { data } = await axios.post(`${API_URL}/auth/login`, { userName, passWord }, captchaHeaders(captchaToken));
    return saveAuthSession(data);
};

export const register = async (account, captchaToken) => {
    const { data } = await axios.post(`${API_URL}/auth/register`, account, captchaHeaders(captchaToken));
    return saveAuthSession(data);
};

// Đường dẫn ảnh đại diện backend trả về là "/uploads/avatars/...", ghép với địa chỉ server của API_URL
export const getAvatarUrl = (user) => (user?.avatarUrl ? new URL(user.avatarUrl, API_URL).href : null);

// UC09: cập nhật họ tên, liên hệ, ngày sinh, giới tính. Lưu lại session để Navbar, ProfileHeader hiện thông tin mới
export const updateProfile = async (accountId, profile, captchaToken) => {
    const { data } = await axios.put(`${API_URL}/auth/profile/${accountId}`, profile, captchaHeaders(captchaToken));
    sessionStore.set(data);
    return data;
};

// UC10: đổi mật khẩu, backend kiểm tra mật khẩu hiện tại trước khi đổi
export const changePassword = async (accountId, oldPassword, newPassword, captchaToken) => {
    await axios.post(`${API_URL}/auth/change-password/${accountId}`, { oldPassword, newPassword }, captchaHeaders(captchaToken));
};

// Tải ảnh đại diện (JPG, PNG, WEBP, tối đa 2MB)
export const uploadAvatar = async (accountId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await axios.post(`${API_URL}/auth/profile/${accountId}/avatar`, formData);
    sessionStore.set(data);
    return data;
};
