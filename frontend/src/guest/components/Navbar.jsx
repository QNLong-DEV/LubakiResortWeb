import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getAvatarUrl, getDisplayName, logout, useCurrentUser } from '../utils/authStore';
import { startNotifications, stopNotifications, useBookingNotifications } from '../utils/notificationStore';
import '../styles/Navbar.css';

// Số trên huy hiệu: quá 9 thì hiện "9+" cho gọn
const badgeText = (count) => (count > 9 ? '9+' : String(count));

// Danh sách các mục trên Navbar và id tương ứng của từng section
const navItems = [
    { name: 'Home', id: 'home' },
    { name: 'About Us', id: 'about' },
    { name: 'Rooms', id: 'rooms' },
    { name: 'Gallery', id: 'gallery' },
    { name: 'Services', id: 'services' },
    { name: 'Area', id: 'area' },
];

const Navbar = () => {
    const [isChoose, setIsChoose] = useState('Home');
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    // Điện thoại / máy tính bảng: các mục Navbar gom vào nút menu (☰)
    const [isNavOpen, setIsNavOpen] = useState(false);
    const menuRef = useRef(null);
    const user = useCurrentUser();
    const { pathname } = useLocation();
    const { count: unreadCount } = useBookingNotifications();

    // Yêu cầu 8: số đơn vừa đổi trạng thái mà khách chưa xem (chỉ tài khoản khách hàng)
    useEffect(() => {
        if (user?.accountID && user.role === 'CUSTOMER') startNotifications(user.accountID);
        else stopNotifications();
    }, [user?.accountID, user?.role]);

    useEffect(() => {
        const handleScroll = () => {
            // Lấy vị trí cuộn hiện tại cộng thêm khoảng bù (150px) để bắt điểm nhạy hơn
            const scrollPosition = window.scrollY + 150;

            for (const item of navItems) {
                const section = document.getElementById(item.id);
                if (section) {
                    const sectionTop = section.offsetTop;
                    const sectionHeight = section.offsetHeight;

                    // Kiểm tra nếu vị trí cuộn nằm trong vùng của section này
                    if (
                        scrollPosition >= sectionTop &&
                        scrollPosition < sectionTop + sectionHeight
                    ) {
                        setIsChoose(item.name);
                        break;
                    }
                }
            }
        };

        window.addEventListener('scroll', handleScroll);
        // Dọn dẹp sự kiện khi component unmount
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (!menuRef.current?.contains(e.target)) setIsMenuOpen(false);
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Đổi trang thì đóng menu trên điện thoại
    useEffect(() => {
        setIsNavOpen(false);
    }, [pathname]);

    // Tải lại trang để RequireLogin không chuyển hướng sang /login khi đang ở trang cần đăng nhập
    const handleLogout = () => {
        logout();
        window.location.assign('/home');
    };

    return (
        <header className="navbar">
            <Link to="/home" className="navbar-logo">LUBAKI RESORT</Link>
            <button
                type="button"
                className="navbar-toggle"
                aria-label={isNavOpen ? 'Đóng menu' : 'Mở menu'}
                aria-expanded={isNavOpen}
                aria-controls="navbar-links"
                onClick={() => setIsNavOpen((open) => !open)}
            >
                <span aria-hidden="true">{isNavOpen ? '✕' : '☰'}</span>
            </button>
            <nav id="navbar-links" className={`navbar-links${isNavOpen ? ' open' : ''}`}>
                {navItems.map((item) => (
                    <Link
                        key={item.id}
                        to={`/home#${item.id}`}
                        className={pathname === '/home' && isChoose === item.name ? 'active' : ''}
                        onClick={() => { setIsChoose(item.name); setIsNavOpen(false); }}
                    >
                        {item.name}
                    </Link>
                ))}
            </nav>

            {user ? (
                <div className="navbar-user" ref={menuRef}>
                    <button
                        type="button"
                        className="navbar-user-btn"
                        aria-expanded={isMenuOpen}
                        aria-label={unreadCount > 0 ? `${getDisplayName(user)}, ${unreadCount} đơn vừa đổi trạng thái` : undefined}
                        onClick={() => setIsMenuOpen((prev) => !prev)}
                    >
                        {unreadCount > 0 && (
                            <span className="navbar-badge navbar-badge-avatar" aria-hidden="true">{badgeText(unreadCount)}</span>
                        )}
                        <span className="navbar-user-avatar" aria-hidden="true">
                            {getAvatarUrl(user) ? (
                                <img src={getAvatarUrl(user)} alt="" className="navbar-user-avatar-img" />
                            ) : (
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                    <circle cx="12" cy="8" r="4" />
                                    <path d="M4 20c0-4 4-6 8-6s8 2 8 6" />
                                </svg>
                            )}
                        </span>
                        <span className="navbar-user-name">{getDisplayName(user)}</span>
                        <span className="navbar-user-arrow" aria-hidden="true">⌄</span>
                    </button>

                    {isMenuOpen && (
                        <div className="navbar-user-menu">
                            <Link to="/profile" onClick={() => setIsMenuOpen(false)}>Thông tin cá nhân</Link>
                            <Link to="/bookingcart" onClick={() => setIsMenuOpen(false)}>Giỏ hàng</Link>
                            <Link to="/bookinghistory" className="navbar-menu-with-badge" onClick={() => setIsMenuOpen(false)}>
                                <span>Lịch sử đặt phòng</span>
                                {unreadCount > 0 && (
                                    <span className="navbar-badge" aria-label={`${unreadCount} đơn vừa đổi trạng thái`}>
                                        {badgeText(unreadCount)}
                                    </span>
                                )}
                            </Link>
                            <Link to="/reviews" onClick={() => setIsMenuOpen(false)}>Lịch sử đánh giá</Link>
                            <button type="button" onClick={handleLogout}>Đăng xuất</button>
                        </div>
                    )}
                </div>
            ) : (
                <Link to="/login" className="navbar-btn">Đăng nhập</Link>
            )}
        </header>
    );
};

export default Navbar;
