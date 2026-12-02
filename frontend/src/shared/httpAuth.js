import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'lubaki_token';

export const getAccessToken = () => sessionStorage.getItem(TOKEN_STORAGE_KEY);

export const setAccessToken = (token) => {
  if (token) {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  }
};

let unauthorizedHandler = null;

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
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
    (error) => {
      const url = error?.config?.url ?? '';
      if (error?.response?.status === 401 && !url.includes('/auth/login')) {
        setAccessToken(null);
        sessionStorage.removeItem('lubaki_session');
        unauthorizedHandler?.();
      }
      return Promise.reject(error);
    }
  );
};

// Gắn tự động cho axios mặc định (dùng trong ManagerApp, các screen Manager và authStore)
attachAuthInterceptor(axios);
