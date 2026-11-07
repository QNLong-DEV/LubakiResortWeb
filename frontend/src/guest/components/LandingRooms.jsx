import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/LandingRooms.css';

const roomsData = [
    {
        title: 'Grand Deluxe Room',
        price: '1.800.000 VNĐ/Đêm',
        img: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=600&q=80',
    },
    {
        title: 'Sweet Luxury Room',
        price: '2.500.000 VNĐ/Đêm',
        img: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=600&q=80',
    },
    {
        title: 'Ocean Family Suite',
        price: '3.200.000 VNĐ/Đêm',
        img: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=600&q=80',
    },
];

const statsData = [
    { number: '25k', label: 'Khách Hài Lòng' },
    { number: '150', label: 'Phòng Nghỉ' },
    { number: '28', label: 'Giải Thưởng' },
    { number: '100', label: 'Nhân Viên Tận Tâm' },
];

const LandingRooms = () => {
    return (
        <section className="landing-rooms" id="rooms">
            <div className="rooms-container">
                <div className="rooms-header">
                    <h2 className="rooms-title serif-title">Khám Phá Thế Giới Nhỏ Của Chúng Tôi</h2>
                    <Link to="/rooms" className="rooms-view-all">Khám Phá</Link>
                </div>

                <div className="rooms-carousel-wrapper">
                    <button className="carousel-arrow left">&lsaquo;</button>

                    <div className="rooms-grid">
                        {roomsData.map((room, index) => (
                            <div className="room-card" key={index}>
                                <img src={room.img} alt={room.title} className="room-img" />
                                <h3 className="room-name">{room.title}</h3>
                                <p className="room-price">{room.price}</p>
                            </div>
                        ))}
                    </div>

                    <button className="carousel-arrow right">&rsaquo;</button>
                </div>

                {/* Thống kê
                <div className="stats-bar">
                    {statsData.map((stat, idx) => (
                        <div className="stat-item" key={idx}>
                            <span className="stat-dot"></span>
                            <div>
                                <h4 className="stat-number">{stat.number}</h4>
                                <p className="stat-label">{stat.label}</p>
                            </div>
                        </div>
                    ))}
                </div> */}
            </div>
        </section>
    );
};

export default LandingRooms;