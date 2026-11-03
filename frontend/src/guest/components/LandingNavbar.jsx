import React, { useState, useEffect } from 'react';
import '../styles/LandingNavbar.css';

// Danh sách các mục trên Navbar và id tương ứng của từng section
const navItems = [
    { name: 'Home', id: 'home' },
    { name: 'About Us', id: 'about' },
    { name: 'Rooms', id: 'rooms' },
    { name: 'Gallery', id: 'gallery' },
    { name: 'Services', id: 'services' },
    { name: 'Area', id: 'area' },
];

const LandingNavbar = () => {
    const [isChoose, setIsChoose] = useState('Home');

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

    return (
        <header className="landing-navbar">
            <div className="navbar-logo">LUBAKI RESORT</div>
            <nav className="navbar-links">
                {navItems.map((item) => (
                    <a
                        key={item.id}
                        href={`#${item.id}`}
                        className={isChoose === item.name ? 'active' : ''}
                        onClick={() => setIsChoose(item.name)}
                    >
                        {item.name}
                    </a>
                ))}
            </nav>
            <button className="navbar-btn">Đăng nhập</button>
        </header>
    );
};

export default LandingNavbar;