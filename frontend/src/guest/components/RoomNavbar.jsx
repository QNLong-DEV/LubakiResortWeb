import React, { useState } from 'react';
import '../styles/RoomNavbar.css';

const RoomNavbar = () => {
    const [activeTab, setActiveTab] = useState('Rooms');
    const navLinks = ['Home', 'About Us', 'Rooms', 'Gallery', 'Services', 'Area'];

    return (
        <header className="room-navbar">
            <div className="room-navbar-logo serif-font">LUBAKI RESORT</div>
            <nav className="room-navbar-links">
                {navLinks.map((item) => (
                    <a
                        key={item}
                        href={`#${item.toLowerCase().replace(' ', '')}`}
                        className={activeTab === item ? 'active' : ''}
                        onClick={() => setActiveTab(item)}
                    >
                        {item}
                    </a>
                ))}
            </nav>
            <button className="user-profile-btn">
                <span className="user-avatar-icon">👤</span>
                <span>Nguyễn Minh</span>
                <span className="dropdown-caret">▾</span>
            </button>
        </header>
    );
};

export default RoomNavbar;