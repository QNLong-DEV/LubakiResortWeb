import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'lubaki_token';
const SESSION_STORAGE_KEY = 'lubaki_session';
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api';

// Access token (15 phút) giữ theo tab trong sessionStorage.
// Refresh token (7 ngày) nằm trong cookie HttpOnly do backend đặt, JavaScript không đọc được.
export const getAccessToken = () => sessionStorage.getItem(TOKEN_STORAGE_KEY);

export const setAccessToken = (token) => {
  if (token) {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  }
};

let unauthorizedHandler = null;
let sessionRefreshedHandler = null;

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
};

// authStore đăng ký để cập nhật thông tin người dùng mỗi khi refresh thành công
export const setSessionRefreshedHandler = (handler) => {
  sessionRefreshedHandler = handler;
};

// Các API xác thực tự xử lý 401, không tự refresh để tránh vòng lặp
const AUTH_URLS = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'];
const isAuthUrl = (url = '') => AUTH_URLS.some((path) => url.includes(path));

let refreshPromise = null;

/**
 * Xin access token mới bằng cookie refresh token.
 * Nhiều request cùng gặp 401 sẽ dùng chung một lần gọi /auth/refresh.
 */
export const refreshAccessToken = () => {
  if (!refreshPromise) {
    refreshPromise = axios
      .post(`${API_URL}/auth/refresh`, null, { withCredentials: true, timeout: 8000 })
      .then(({ data }) => {
        setAccessToken(data.accessToken);
        sessionRefreshedHandler?.(data);
        return data;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

const clearSession = () => {
  setAccessToken(null);
  sessionStorage.removeItem(SESSION_STORAGE_KEY);
  unauthorizedHandler?.();
};

export const attachAuthInterceptor = (axiosInstance) => {
  axiosInstance.interceptors.request.use((config) => {
    const token = getAccessToken();
    if (token) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  axiosInstance.interceptors.response.use(
    (res) => res,
    async (error) => {
      const original = error?.config;
      const url = original?.url ?? '';
      if (error?.response?.status !== 401 || !original || isAuthUrl(url)) {
        return Promise.reject(error);
      }
      // Access token hết hạn: refresh một lần rồi gửi lại request cũ
      if (!original._retried) {
        original._retried = true;
        try {
          const { accessToken } = await refreshAccessToken();
          original.headers = original.headers ?? {};
          original.headers.Authorization = `Bearer ${accessToken}`;
          return axiosInstance(original);
        } catch {
          // Refresh token hết hạn hoặc đã đăng xuất: xóa phiên bên dưới
        }
      }
      clearSession();
      return Promise.reject(error);
    }
  );
};

// Gắn tự động cho axios mặc định (dùng trong ManagerApp, các screen Manager và authStore)
attachAuthInterceptor(axios);
