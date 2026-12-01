import { useState, useEffect } from 'react';
import axios from 'axios';
import { RoomDTO, BookingDTO } from '../types';
import { Button } from './UI';
import { API_URL, toLocalDateString } from '../utils/managerAuth';

const DAY_NAMES = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

export function RoomCalendar({
  rooms,
  refreshKey = 0,
  onSelectRoom,
  onSelectBooking,
  toast
}: {
  rooms: RoomDTO[];
  refreshKey?: number;
  onSelectRoom: (id: number) => void;
  onSelectBooking?: (booking: BookingDTO) => void;
  toast?: (msg: string) => void;
}) {
  // 1. Quản lý tuần: 0 = tuần hiện tại, -1 = tuần trước, +1 = tuần sau
  const [weekOffset, setWeekOffset] = useState<number>(0);
  const [bookings, setBookings] = useState<BookingDTO[]>([]);

  // 2. Tải danh sách đơn đặt phòng từ Backend
  useEffect(() => {
    axios.get(`${API_URL}/manager/bookings`)
      .then(res => setBookings(Array.isArray(res.data) ? res.data : []))
      .catch(console.error);
  }, [refreshKey]);

  // 3. Tính toán 7 ngày trong tuần (bắt đầu từ Thứ 2)
  const today = new Date();
  const dayOfWeek = today.getDay();
  const mondayDiff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() + mondayDiff + weekOffset * 7);

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    return d;
  });

  // 4. Kiểm tra phòng có đơn đặt trong ngày không (hỗ trợ đơn nhiều phòng dạng "305, 306")
  const getBooking = (roomNumber: string, day: Date) => {
    const dateStr = toLocalDateString(day);
    return bookings.find(b => {
      const bookingRooms = (b.roomNumber || '').split(',').map(s => s.trim());
      return (
        bookingRooms.includes(roomNumber) &&
        !['CANCELLED', 'REJECTED', 'EXPIRED'].includes(b.status) &&
        b.checkInDate && b.checkOutDate &&
        dateStr >= b.checkInDate && dateStr < b.checkOutDate
      );
    });
  };

  // Định dạng ngày hiển thị ngắn dd/MM
  const formatShort = (d: Date) => `${d.getDate()}/${d.getMonth() + 1}`;
  const todayISO = toLocalDateString(today);

  return (
    <div className="card calendar-card">
      {/* Tiêu đề & Điều hướng chuyển tuần */}
      <div className="section-head" style={{ marginBottom: 16 }}>
        <div>
          <h3>Lịch đặt phòng</h3>
          <p>Phân biệt lịch sử dụng theo ngày và trạng thái vận hành</p>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Button tone="secondary" onClick={() => setWeekOffset(prev => prev - 1)}>‹ Tuần trước</Button>
          <Button tone="secondary" onClick={() => setWeekOffset(0)}>Hôm nay</Button>
          <Button tone="secondary" onClick={() => setWeekOffset(prev => prev + 1)}>Tuần sau ›</Button>
          <div className="date-chip">
            {formatShort(days[0])} – {formatShort(days[6])}, {days[0].getFullYear()}
          </div>
        </div>
      </div>

      {/* Lưới lịch hiển thị dạng Timeline */}
      <div className="timeline">
        {/* Hàng tiêu đề 7 ngày */}
        <div className="tl-head" style={{ gridTemplateColumns: '180px repeat(7, 1fr)' }}>
          <b>Phòng ({rooms.length})</b>
          {days.map((d, i) => {
            const isToday = toLocalDateString(d) === todayISO;
            return (
              <span key={i} style={{ textAlign: 'center', background: isToday ? '#e8f5e9' : 'transparent', fontWeight: isToday ? 'bold' : 'normal' }}>
                {DAY_NAMES[i]} {formatShort(d)} {isToday && '(Nay)'}
              </span>
            );
          })}
        </div>

        {/* Các dòng phòng */}
        {rooms.map(r => (
          <div className="tl-row" key={r.roomID} style={{ gridTemplateColumns: '180px repeat(7, 1fr)' }}>
            {/* Cột tên phòng (bấm để xem chi tiết) */}
            <b 
              onClick={() => onSelectRoom(r.roomID)}
              style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}
              title="Bấm để xem chi tiết phòng"
            >
              {r.roomNumber}
              <small>{r.roomTypeName} · {r.zoneName || `Tầng ${r.floorNumber}`}</small>
            </b>

            {/* 7 ô tương ứng với 7 ngày */}
            {days.map((d, i) => {
              const b = getBooking(r.roomNumber, d);

              if (b) {
                return (
                  <span 
                    key={i} 
                    className="booked" 
                    onClick={() => onSelectBooking ? onSelectBooking(b) : toast?.(`Đơn #${b.bookingID}: ${b.nameOfCustomer} (${b.status})`)}
                    style={{ cursor: 'pointer' }}
                    title={`Đơn #${b.bookingID}: ${b.nameOfCustomer} (${b.checkInDate} -> ${b.checkOutDate})`}
                  >
                    {b.nameOfCustomer}
                  </span>
                );
              }

              if (r.status === 'OUT_OF_SERVICE') {
                return <span key={i} style={{ background: '#fef3c7', color: '#b45309' }}>Bảo trì</span>;
              }

              if (r.status === 'INACTIVE') {
                return <span key={i} style={{ background: '#fee2e2', color: '#b91c1c' }}>Tạm ngưng</span>;
              }

              return <span key={i} style={{ textAlign: 'center', color: '#ccc' }}>—</span>;
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
