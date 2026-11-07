import axios from 'axios';
import { createLocalStore } from './localStore';

export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api';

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
