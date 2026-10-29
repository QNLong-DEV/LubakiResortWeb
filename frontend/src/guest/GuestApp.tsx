import { useEffect, useState } from 'react';
import axios from 'axios';
import './guest.css';

type Room = {
  id: number;
  roomNumber: string;
  roomName: string | null;
  description: string | null;
  basePrice: number;
  status: string;
  floorId: number;
  roomTypeId: number;
};

export default function GuestApp() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get<Room[]>('http://localhost:8080/api/rooms')
      .then(response => {
        setRooms(response.data);
        setLoading(false);
      })
      .catch(() => {
        setError('Không gọi được API. Đang hiển thị dữ liệu mẫu.');
        setRooms([
          { id: 1, roomNumber: 'A.101', roomName: 'Deluxe Garden View', description: 'Phòng tiện nghi nhìn ra vườn nhiệt đới xanh mát', basePrice: 2480000, status: 'AVAILABLE', floorId: 1, roomTypeId: 1 },
          { id: 2, roomNumber: 'A.203', roomName: 'Deluxe King Garden', description: 'Phòng King cao cấp với ban công riêng hướng sân vườn', basePrice: 2880000, status: 'AVAILABLE', floorId: 2, roomTypeId: 1 },
          { id: 3, roomNumber: 'B.305', roomName: 'Suite Ocean View', description: 'Phòng Suite toàn cảnh vịnh biển lộng gió hoàng hôn', basePrice: 3750000, status: 'BOOKED', floorId: 3, roomTypeId: 2 },
          { id: 4, roomNumber: 'V.102', roomName: 'Villa Private Pool', description: 'Biệt thự hồ bơi riêng tư đẳng cấp dành cho gia đình', basePrice: 6200000, status: 'AVAILABLE', floorId: 1, roomTypeId: 3 }
        ]);
        setLoading(false);
      });
  }, []);

  return (
    <div className="guest-page">
      <header className="guest-nav">
        <div className="guest-brand">
          <span className="logo-circle">L</span>
          <div>
            <b>LUBAKI</b>
            <small>RESORT & SPA</small>
          </div>
        </div>
        <nav className="guest-menu">
          <a href="#rooms" className="active">Phòng & Biệt thự</a>
          <a href="#services">Dịch vụ & Tiện ích</a>
          <a href="#offers">Ưu đãi</a>
          <a href="#contact">Liên hệ</a>
        </nav>
        <button className="book-btn">Đặt phòng ngay</button>
      </header>

      <main className="guest-container">
        <section className="hero">
          <span className="eyebrow-guest">TRẢI NGHIỆM NGHỈ DƯỠNG ĐẲNG CẤP</span>
          <h1>Chào mừng đến với Lubaki Resort</h1>
          <p>Kỳ nghỉ thiên đường hòa mình giữa thiên nhiên biển xanh và dịch vụ tận tâm 5 sao.</p>
        </section>

        {error && <div className="notice-banner">{error}</div>}

        <section className="room-grid">
          {rooms.map(room => (
            <article className="room-card" key={room.id}>
              <div className="room-top">
                <span>PHÒNG {room.roomNumber}</span>
                <span className={room.status === 'AVAILABLE' ? 'tag-available' : 'tag-busy'}>
                  {room.status === 'AVAILABLE' ? 'Còn trống' : 'Đã đặt'}
                </span>
              </div>
              <h2>{room.roomName || `Phòng ${room.roomNumber}`}</h2>
              <p>{room.description || 'Không gian nghỉ ngơi thư giãn tiện nghi đầy đủ.'}</p>
              <div className="room-price-row">
                <strong>{Number(room.basePrice).toLocaleString('vi-VN')} ₫ <small>/ đêm</small></strong>
                <button className="select-btn">Chọn phòng</button>
              </div>
            </article>
          ))}
        </section>

        {loading && <p className="loading-text">Đang tải danh sách phòng...</p>}
      </main>
    </div>
  );
}
