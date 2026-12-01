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
import PaymentResultPage from './guest/screens/PaymentResultPage';
import BookingConfirmationPage from './guest/screens/BookingConfirmationPage';
import CancelBookingPage from './guest/screens/CancelBookingPage';
import EditBookingPage from './guest/screens/EditBookingPage';
import ReviewHistoryPage from './guest/screens/ReviewHistoryPage';
import AboutPage from './guest/screens/AboutPage';
import ZoneDetailPage from './guest/screens/ZoneDetailPage';
import ChatMockupPage from './mockup/ChatMockupPage';
import NotificationMockupPage from './mockup/NotificationMockupPage';
import ChatWidget from './guest/components/chat/ChatWidget';
import RequireLogin from './guest/components/RequireLogin';
import { RequireManager } from './manager/components/RequireManager';
import ScrollToTop from './ScrollToTop';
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
      {/* Chuyển trang thì cuộn lên đầu */}
      <ScrollToTop />
      {/* <ViewSwitcher /> */}
      <Routes>
        <Route path="/manager" element={<RequireManager><ManagerApp /></RequireManager>} />
        <Route path="/guest" element={<GuestApp />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/home" element={<LandingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/rooms" element={<RoomListPage />} />
        <Route path="/rooms/:id" element={<RoomDetailPage />} />
        <Route path="/area/:id" element={<ZoneDetailPage />} />
        <Route path="/bookingcart" element={<BookingCartPage />} />
        <Route path="/profile" element={<RequireLogin><ProfilePage /></RequireLogin>} />
        <Route path="/bookingform" element={<RequireLogin><BookingPage /></RequireLogin>} />
        <Route path="/payment/vnpay-return" element={<RequireLogin><PaymentResultPage /></RequireLogin>} />
        <Route path="/payment/:id" element={<RequireLogin><PaymentPage /></RequireLogin>} />
        <Route path="/bookinghistory" element={<RequireLogin><BookingHistoryPage /></RequireLogin>} />
        <Route path="/reviews" element={<RequireLogin><ReviewHistoryPage /></RequireLogin>} />
        <Route path="/bookings/:id" element={<RequireLogin><BookingDetailPage /></RequireLogin>} />
        <Route path="/bookings/:id/confirmation" element={<RequireLogin><BookingConfirmationPage /></RequireLogin>} />
        <Route path="/bookings/:id/cancel" element={<RequireLogin><CancelBookingPage /></RequireLogin>} />
        <Route path="/bookings/:id/edit" element={<RequireLogin><EditBookingPage /></RequireLogin>} />
        <Route path="/mockup/chat" element={<ChatMockupPage />} />
        <Route path="/mockup/notifications" element={<NotificationMockupPage />} />
        <Route path="/roomdetail" element={<Navigate to="/rooms" replace />} />
        <Route path="/payment" element={<Navigate to="/bookinghistory" replace />} />
        <Route path="/bookingdetail" element={<Navigate to="/bookinghistory" replace />} />
        <Route path="/" element={<Navigate to="/manager" replace />} />
        <Route path="*" element={<Navigate to="/manager" replace />} />
      </Routes>
      {/* Hộp thoại hỗ trợ khách hàng (UC23): tự ẩn ở trang quản lý, đăng nhập, đăng ký */}
      <ChatWidget />
    </BrowserRouter>
  );
}
