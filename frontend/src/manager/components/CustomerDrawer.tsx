import { useState, useEffect } from 'react';
import axios from 'axios';
import { CustomerDTO, BookingDTO } from '../types';
import { Button, Badge } from './UI';

export function CustomerDrawer({
  customer,
  close,
  onStatusChange
}: {
  customer: CustomerDTO;
  close: () => void;
  onStatusChange: () => void;
}) {
  const [bookings, setBookings] = useState<BookingDTO[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // 1. Tải lịch sử các chuyến lưu trú của khách hàng này
  useEffect(() => {
    axios.get(`http://localhost:8080/api/manager/customers/${customer.accountID}/bookings`)
      .then(res => setBookings(Array.isArray(res.data) ? res.data : []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [customer.accountID]);

  // 2. Xử lý Khóa / Mở khóa tài khoản
  const handleToggleLock = () => {
    const nextStatus = customer.status === 'ACTIVE' ? 'LOCKED' : 'ACTIVE';
    const confirmMsg = nextStatus === 'LOCKED' 
      ? `Bạn có chắc muốn tạm khóa tài khoản của khách "${customer.customerName}"?` 
      : `Mở khóa tài khoản cho khách "${customer.customerName}"?`;

    if (!window.confirm(confirmMsg)) return;

    axios.put(`http://localhost:8080/api/manager/customers/${customer.accountID}/status?status=${nextStatus}`)
      .then(() => onStatusChange())
      .catch(err => {
        console.error('Lỗi đổi trạng thái:', err);
        alert('Không thể cập nhật trạng thái tài khoản!');
      });
  };

  const initials = (customer.customerName || 'KH').split(' ').slice(-2).map(x => x[0]).join('').toUpperCase();

  return (
    <div className="overlay" onMouseDown={e => e.target === e.currentTarget && close()}>
      <aside className="drawer">
        <header>
          <div>
            <p>HỒ SƠ KHÁCH HÀNG #{customer.accountID}</p>
            <h2>{customer.customerName}</h2>
          </div>
          <button className="close" onClick={close}>×</button>
        </header>

        <div className="drawer-body">
          {/* Thông tin cá nhân cơ bản */}
          <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginBottom: 20 }}>
            <span className="avatar" style={{ width: 52, height: 52, fontSize: 18 }}>{initials}</span>
            <div>
              <b style={{ fontSize: 16, display: 'block' }}>{customer.customerName}</b>
              <small style={{ color: '#64748b' }}>@{customer.userName} · Thành viên</small>
              <div style={{ marginTop: 4 }}>
                <Badge tone={customer.status === 'ACTIVE' ? 'success' : 'danger'}>
                  {customer.status === 'ACTIVE' ? 'Đang hoạt động' : 'Tạm khóa'}
                </Badge>
              </div>
            </div>
          </div>

          {/* Chi tiết liên hệ */}
          <div className="info-grid">
            <div>
              <small>Số điện thoại</small>
              <b>{customer.phone || 'Chưa cập nhật'}</b>
            </div>
            <div>
              <small>Email</small>
              <b>{customer.email || 'Chưa cập nhật'}</b>
            </div>
            <div>
              <small>Giới tính</small>
              <b>{customer.gender === 'MALE' ? 'Nam' : (customer.gender === 'FEMALE' ? 'Nữ' : 'Khác')}</b>
            </div>
            <div>
              <small>Ngày sinh</small>
              <b>{customer.dateBorn ? new Date(customer.dateBorn).toLocaleDateString('vi-VN') : '—'}</b>
            </div>
            <div>
              <small>Ngày tham gia</small>
              <b>{customer.createdAt ? new Date(customer.createdAt).toLocaleDateString('vi-VN') : '—'}</b>
            </div>
            <div>
              <small>Tổng chi tiêu</small>
              <b style={{ color: '#059669' }}>{Number(customer.totalSpent || 0).toLocaleString('vi-VN')} ₫</b>
            </div>
          </div>

          <hr style={{ border: 0, borderTop: '1px solid #e2e8f0', margin: '20px 0' }} />

          {/* Lịch sử đặt phòng */}
          <h4 style={{ margin: '0 0 12px', fontSize: 13, color: '#1e293b' }}>
            Lịch sử lưu trú ({bookings.length} lần)
          </h4>

          {loading ? (
            <p style={{ color: '#94a3b8', fontSize: 12 }}>Đang tải lịch sử...</p>
          ) : bookings.length === 0 ? (
            <p style={{ color: '#94a3b8', fontSize: 12 }}>Khách chưa có đơn đặt phòng nào.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {bookings.map(b => (
                <div key={b.bookingID} style={{ background: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <b>Đơn #{b.bookingID} · Phòng {b.roomNumber}</b>
                    <Badge tone={b.status === 'CONFIRMED' || b.status === 'CHECKED_IN' ? 'success' : 'neutral'}>
                      {b.status}
                    </Badge>
                  </div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>
                    {b.checkInDate} → {b.checkOutDate}
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#0f172a', marginTop: 4 }}>
                    {Number(b.totalOfBooking || 0).toLocaleString('vi-VN')} ₫
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <footer>
          <Button 
            tone={customer.status === 'ACTIVE' ? 'danger' : 'primary'}
            onClick={handleToggleLock}
          >
            {customer.status === 'ACTIVE' ? 'Tạm khóa tài khoản' : 'Mở khóa tài khoản'}
          </Button>
          <Button tone="secondary" onClick={close}>Đóng</Button>
        </footer>
      </aside>
    </div>
  );
}
