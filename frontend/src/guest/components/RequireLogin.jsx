import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useCurrentUser } from '../utils/authStore';

// Khách xem phòng tự do, chỉ cần đăng nhập ở các trang gắn với tài khoản.
// Lưu trang đang vào để đăng nhập xong quay lại đúng chỗ, giữ cả phòng đã chọn.
const RequireLogin = ({ children }) => {
    const user = useCurrentUser();
    const location = useLocation();

    if (!user) {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }
    if (user.role === 'MANAGER') {
        return <Navigate to="/manager" replace />;
    }
    return children;
};

export default RequireLogin;
