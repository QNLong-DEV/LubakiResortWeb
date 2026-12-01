import axios from 'axios';
import { attachAuthInterceptor } from '../../shared/httpAuth';

// Địa chỉ backend lấy từ VITE_API_URL trong file .env, đổi server thì chỉ cần sửa ở đó
export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api';

// Mọi lời gọi API phía khách dùng chung instance này
export const api = axios.create({ baseURL: API_URL });
attachAuthInterceptor(api);

// Lấy câu thông báo lỗi backend trả về (server.error.include-message=always), nếu không có thì dùng câu mặc định
export const getErrorMessage = (error, fallback) =>
    error?.response?.data?.message || fallback;
