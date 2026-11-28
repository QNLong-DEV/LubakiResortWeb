import axios from 'axios';
import { API_URL } from '../api/client';
import { createLocalStore } from './localStore';

// Giữ export cũ để các file đang import API_URL từ authStore vẫn chạy
export { API_URL };

// Backend chưa có JWT nên chỉ lưu thông tin tài khoản trả về khi đăng nhập, chưa có token
const sessionStore = createLocalStore('lubaki_session', null);

export const useCurrentUser = sessionStore.useValue;
export const getCurrentUser = sessionStore.get;
export const logout = () => sessionStore.set(null);

// Dữ liệu mẫu lưu họ ở firstName và tên ở lastName
export const getDisplayName = (user) =>
    [user.firstName, user.lastName].filter(Boolean).join(' ') || user.userName;

export const login = async (userName, passWord) => {
    const { data } = await axios.post(`${API_URL}/auth/login`, { userName, passWord });
    sessionStore.set(data);
    return data;
};

export const register = async (account) => {
    const { data } = await axios.post(`${API_URL}/auth/register`, account);
    sessionStore.set(data);
    return data;
};

// Cùng quy tắc với PasswordPolicy.REGEX ở backend: 9–100 ký tự, có chữ hoa, chữ thường, chữ số và ký tự đặc biệt
export const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{9,100}$/;

// Đường dẫn ảnh đại diện backend trả về là "/uploads/avatars/...", ghép với địa chỉ server của API_URL
export const getAvatarUrl = (user) => (user?.avatarUrl ? new URL(user.avatarUrl, API_URL).href : null);

// UC09: cập nhật họ tên, liên hệ, ngày sinh, giới tính. Lưu lại session để Navbar, ProfileHeader hiện thông tin mới
export const updateProfile = async (accountId, profile) => {
    const { data } = await axios.put(`${API_URL}/auth/profile/${accountId}`, profile);
    sessionStore.set(data);
    return data;
};

// UC10: đổi mật khẩu, backend kiểm tra mật khẩu hiện tại trước khi đổi
export const changePassword = async (accountId, oldPassword, newPassword) => {
    await axios.post(`${API_URL}/auth/change-password/${accountId}`, { oldPassword, newPassword });
};

// Tải ảnh đại diện (JPG, PNG, WEBP, tối đa 2MB)
export const uploadAvatar = async (accountId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await axios.post(`${API_URL}/auth/profile/${accountId}/avatar`, formData);
    sessionStore.set(data);
    return data;
};
