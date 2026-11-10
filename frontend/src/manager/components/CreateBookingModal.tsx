import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from './UI';

interface RoomOption {
  id: number;
  roomNumber: string;
  roomName: string;
  basePrice: number;
  roomTypeName?: string;
  status?: string;
}

const DEFAULT_ROOMS: RoomOption[] = [
  { id: 1, roomNumber: 'A101', roomName: 'Standard Garden View', basePrice: 800000, roomTypeName: 'Standard' },
  { id: 2, roomNumber: 'A102', roomName: 'Standard Garden View 2', basePrice: 800000, roomTypeName: 'Standard' },
  { id: 3, roomNumber: 'A201', roomName: 'Deluxe Garden View', basePrice: 1600000, roomTypeName: 'Deluxe' },
  { id: 5, roomNumber: 'B101', roomName: 'Deluxe Ocean View', basePrice: 1800000, roomTypeName: 'Deluxe' },
  { id: 6, roomNumber: 'B102', roomName: 'Deluxe Ocean View 2', basePrice: 1800000, roomTypeName: 'Deluxe' },
  { id: 7, roomNumber: 'B201', roomName: 'Suite Ocean View', basePrice: 3200000, roomTypeName: 'Suite' },
  { id: 8, roomNumber: 'B202', roomName: 'Suite Ocean View 2', basePrice: 3200000, roomTypeName: 'Suite' },
  { id: 9, roomNumber: 'C101', roomName: 'Family Room', basePrice: 2500000, roomTypeName: 'Family' },
  { id: 10, roomNumber: 'C102', roomName: 'Family Room 2', basePrice: 2500000, roomTypeName: 'Family' },
  { id: 11, roomNumber: 'C201', roomName: 'Family Suite', basePrice: 3500000, roomTypeName: 'Family Suite' },
  { id: 13, roomNumber: 'V001', roomName: 'Garden Villa', basePrice: 5000000, roomTypeName: 'Villa' },
  { id: 14, roomNumber: 'V002', roomName: 'Ocean Villa', basePrice: 6000000, roomTypeName: 'Villa' }
];

export function CreateBookingModal({
  close,
  onSuccess,
  toast
}: {
  close: () => void;
  onSuccess: () => void;
  toast: (msg: string) => void;
}) {
  const [rooms, setRooms] = useState<RoomOption[]>(DEFAULT_ROOMS);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [roomId, setRoomId] = useState<number>(DEFAULT_ROOMS[0].id);
  
  // Mặc định ngày hôm nay và ngày mai
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const [checkInDate, setCheckInDate] = useState(today);
  const [checkOutDate, setCheckOutDate] = useState(tomorrow);
  const [amountOfPeople, setAmountOfPeople] = useState(2);
  const [status, setStatus] = useState('CONFIRMED');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        let res;
        try {
          res = await axios.get('http://localhost:8080/api/manager/bookings/rooms');
        } catch {
          res = await axios.get('http://localhost:8080/api/rooms');
        }

        if (res && Array.isArray(res.data) && res.data.length > 0) {
          const mapped: RoomOption[] = res.data.map((r: any) => ({
            id: Number(r.id ?? r.roomID ?? r.roomId),
            roomNumber: String(r.roomNumber || ''),
            roomName: r.roomName || r.roomTypeName || `Phòng ${r.roomNumber}`,
            basePrice: Number(r.basePrice || 0),
            roomTypeName: r.roomTypeName || (r.roomType ? r.roomType.typeName : ''),
            status: r.status || 'ACTIVE'
          }))
            // Chỉ phòng đang hoạt động mới nhận đặt (phòng bảo trì/tạm ngưng bị ẩn)
            .filter((r: RoomOption) => r.status === 'ACTIVE');
          setRooms(mapped);
          if (mapped.length > 0) {
            setRoomId(mapped[0].id);
          }
        }
      } catch (err) {
        console.warn('Không tải được danh sách phòng từ server, sử dụng danh sách phòng có sẵn:', err);
      }
    };

    fetchRooms();
  }, []);

  const selectedRoom = rooms.find(r => r.id === roomId) || rooms[0];
  const checkInTime = new Date(checkInDate).getTime();
  const checkOutTime = new Date(checkOutDate).getTime();
  const nights = Math.max(1, Math.round((checkOutTime - checkInTime) / 86400000));
  const estimatedRoomTotal = (selectedRoom?.basePrice || 0) * nights;
  const estimatedVat = Math.round(estimatedRoomTotal * 0.08);
  const estimatedGrandTotal = estimatedRoomTotal + estimatedVat;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      toast('Vui lòng nhập tên khách hàng');
      return;
    }
    if (!roomId) {
      toast('Vui lòng chọn phòng lưu trú');
      return;
    }
    if (checkOutDate <= checkInDate) {
      toast('Ngày trả phòng phải sau ngày nhận phòng');
      return;
    }

    setSubmitting(true);
    axios.post('http://localhost:8080/api/manager/bookings', {
      nameOfCustomer: customerName.trim(),
      phoneOfCustomer: phone.trim(),
      emailOfCustomer: email.trim(),
      roomId: Number(roomId),
      checkInDate,
      checkOutDate,
      amountOfPeople: Number(amountOfPeople),
      status
    })
      .then(() => {
        toast('Tạo đặt phòng mới thành công!');
        onSuccess();
        close();
      })
      .catch(err => {
        console.error('Lỗi khi tạo đặt phòng:', err);
        toast('Không thể tạo đặt phòng, vui lòng thử lại.');
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

  return (
    <div className="overlay" onMouseDown={e => e.target === e.currentTarget && close()}>
      <div className="modal" style={{ maxWidth: 580 }}>
        <header>
          <div>
            <p>QUẢN LÝ ĐẶT PHÒNG</p>
            <h2>Tạo đặt phòng tại quầy</h2>
          </div>
          <button className="close" onClick={close} type="button">×</button>
        </header>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <label className="wide">
              Họ và tên khách hàng *
              <input
                required
                value={customerName}
                onChange={e => setCustomerName(e.target.value)}
                placeholder="VD: Nguyễn Văn An"
              />
            </label>

            <label>
              Số điện thoại
              <input
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="VD: 090 123 4567"
              />
            </label>

            <label>
              Email liên hệ
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="VD: khachhang@gmail.com"
              />
            </label>

            <label className="wide">
              Chọn phòng lưu trú * ({rooms.length} phòng khả dụng)
              <select
                required
                value={roomId}
                onChange={e => setRoomId(Number(e.target.value))}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 8,
                  border: '1px solid #cbd5e1',
                  fontSize: 14,
                  backgroundColor: '#fff',
                  cursor: 'pointer'
                }}
              >
                {rooms.map(r => (
                  <option key={r.id} value={r.id}>
                    Phòng {r.roomNumber} - {r.roomName} ({Number(r.basePrice).toLocaleString('vi-VN')} đ/đêm)
                  </option>
                ))}
              </select>
            </label>

            <label>
              Ngày nhận phòng *
              <input
                type="date"
                required
                value={checkInDate}
                onChange={e => setCheckInDate(e.target.value)}
              />
            </label>

            <label>
              Ngày trả phòng *
              <input
                type="date"
                required
                value={checkOutDate}
                onChange={e => setCheckOutDate(e.target.value)}
              />
            </label>

            <label>
              Số lượng khách
              <input
                type="number"
                min="1"
                max="10"
                value={amountOfPeople}
                onChange={e => setAmountOfPeople(Number(e.target.value))}
              />
            </label>

            <label>
              Trạng thái ban đầu
              <select
                value={status}
                onChange={e => setStatus(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 8,
                  border: '1px solid #cbd5e1',
                  fontSize: 14,
                  backgroundColor: '#fff'
                }}
              >
                <option value="CONFIRMED">Đã thanh toán (CONFIRMED)</option>
                <option value="PENDING">Chờ thanh toán (PENDING)</option>
                <option value="CHECKED_IN">Nhận phòng ngay (CHECKED_IN)</option>
              </select>
            </label>

            <div style={{
              gridColumn: '1 / -1',
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: 8,
              padding: '12px 16px',
              marginTop: 4
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
                <span style={{ color: '#64748b' }}>Phòng được chọn:</span>
                <b style={{ color: '#0f172a' }}>Phòng {selectedRoom?.roomNumber} - {selectedRoom?.roomName}</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
                <span style={{ color: '#64748b' }}>Đơn giá lưu trú:</span>
                <span style={{ color: '#0f172a' }}>{Number(selectedRoom?.basePrice || 0).toLocaleString('vi-VN')} đ × {nights} đêm</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
                <span style={{ color: '#64748b' }}>Thuế & Phí dịch vụ (VAT 8%):</span>
                <span style={{ color: '#64748b' }}>{estimatedVat.toLocaleString('vi-VN')} đ</span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                paddingTop: 8,
                marginTop: 4,
                borderTop: '1px dashed #cbd5e1',
                fontSize: 14,
                fontWeight: 600
              }}>
                <span style={{ color: '#16382d' }}>Tổng tiền dự kiến:</span>
                <span style={{ color: '#0d9488', fontSize: 16 }}>{estimatedGrandTotal.toLocaleString('vi-VN')} đ</span>
              </div>
            </div>
          </div>

          <footer style={{ marginTop: 20 }}>
            <Button tone="secondary" onClick={close} type="button">Hủy</Button>
            <Button type="submit" tone="primary" disabled={submitting}>
              {submitting ? 'Đang tạo...' : 'Xác nhận tạo đơn'}
            </Button>
          </footer>
        </form>
      </div>
    </div>
  );
}
