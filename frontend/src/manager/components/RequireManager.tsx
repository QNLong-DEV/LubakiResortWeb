import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useCurrentUser } from '../../guest/utils/authStore';

// Chặn truy cập /manager nếu chưa đăng nhập hoặc không phải tài khoản MANAGER
export function RequireManager({ children }: { children: React.ReactElement }) {
  const user = useCurrentUser() as { role?: string } | null;
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (user.role !== 'MANAGER') {
    return <Navigate to="/home" replace />;
  }
  return children;
}
