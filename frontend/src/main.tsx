import React from 'react';
import { createRoot } from 'react-dom/client';
import './shared/httpAuth';
import { restoreSession } from './guest/utils/authStore';
import App from './App';
import './index.css';

// Khôi phục phiên đăng nhập (từ cookie refresh token) trước khi render,
// để các trang cần đăng nhập không chuyển nhầm về /login
restoreSession().finally(() => {
  createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
});
