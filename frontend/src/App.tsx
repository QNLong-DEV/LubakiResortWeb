import { BrowserRouter, Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import ManagerApp from './manager/ManagerApp';
import GuestApp from './guest/GuestApp';
import LoginPage from './guest/screens/LoginPage';
import SignupPage from './guest/screens/SignupPage';
import LandingPage from './guest/screens/LandingPage';
import RoomListPage from './guest/screens/RoomListPage';
import ProfilePage from './guest/screens/ProfilePage';
import RoomDetailPage from './guest/screens/RoomDetailPage';
import BookingPage from './guest/screens/BookingPage';
import PaymentPage from './guest/screens/PaymentPage';
import BookingHistoryPage from './guest/screens/BookingHistoryPage';
import BookingCartPage from './guest/screens/BookingCartPage';
import BookingDetailPage from './guest/screens/BookingDetailPage';
function ViewSwitcher() {
  const location = useLocation();
  const isManager = location.pathname.startsWith('/manager') || location.pathname === '/';

  return (
    <aside
      aria-label="Chuyển đổi giao diện"
      style={{
        position: 'fixed',
        bottom: 16,
        left: 16,
        zIndex: 9999,
        background: 'rgba(22, 56, 45, 0.94)',
        backdropFilter: 'blur(8px)',
        padding: '6px 10px',
        borderRadius: '30px',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
        fontSize: '12px',
        fontFamily: "'Be Vietnam Pro', sans-serif",
        border: '1px solid rgba(197, 164, 109, 0.35)'
      }}
    >
      <span style={{ color: '#C5A46D', fontWeight: 600, paddingLeft: 4 }}>Chế độ:</span>
      <Link
        to="/manager"
        style={{
          color: isManager ? '#16382D' : '#d8e1dd',
          background: isManager ? '#C5A46D' : 'transparent',
          textDecoration: 'none',
          padding: '4px 10px',
          borderRadius: '20px',
          fontWeight: 600,
          transition: 'all 0.2s ease'
        }}
      >
        Quản lý (Manager)
      </Link>
      <Link
        to="/guest"
        style={{
          color: !isManager ? '#16382D' : '#d8e1dd',
          background: !isManager ? '#C5A46D' : 'transparent',
          textDecoration: 'none',
          padding: '4px 10px',
          borderRadius: '20px',
          fontWeight: 600,
          transition: 'all 0.2s ease'
        }}
      >
        Khách hàng (Guest)
      </Link>
    </aside>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      {/* <ViewSwitcher /> */}
      <Routes>
        <Route path="/manager" element={<ManagerApp />} />
        <Route path="/guest" element={<GuestApp />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/home" element={<LandingPage />} />
        <Route path="/rooms" element={<RoomListPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/roomdetail" element={<RoomDetailPage />} />
        <Route path="/bookingform" element={<BookingPage />} />
        <Route path="/payment" element={<PaymentPage />} />
        <Route path="/bookinghistory" element={<BookingHistoryPage />} />
        <Route path="/bookingcart" element={<BookingCartPage />} />
        <Route path="/bookingdetail" element={<BookingDetailPage />} />
        <Route path="/" element={<Navigate to="/manager" replace />} />
        <Route path="*" element={<Navigate to="/manager" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
