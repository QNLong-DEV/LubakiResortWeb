import { useState, useEffect } from 'react';
import axios from 'axios';
import { CustomerDTO, BookingDTO } from '../types';
import { Button, Badge } from './UI';
import { ACCOUNT_STATUS, BOOKING_STATUS, statusMeta, statusOptions } from '../statuses';
import { API_URL } from '../utils/managerAuth';

export function CustomerDrawer({
  customer,
  close,
  toast,
  onStatusChange,
  onOpenReservation,
}: {
  customer: CustomerDTO;
  close: () => void;
  toast?: (msg: string) => void;
  onStatusChange: () => void;
  onOpenReservation?: (b: BookingDTO) => void;
}) {
  const notify = toast || ((msg: string) => alert(msg));
  const [bookings, setBookings] = useState<BookingDTO[]>([]);
  const [loadingBookings, setLoadingBookings] = useState<boolean>(true);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);

  // Dữ liệu form chỉnh sửa
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    gender: 'MALE',
    dateBorn: '',
    status: 'ACTIVE'
  });

  // Cập nhật giá trị trường trong form
  const updateForm = (key: string, value: string) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  // Đồng bộ thông tin khi mở hoặc đổi khách hàng
  useEffect(() => {
    setForm({
      firstName: customer.firstName || '',
      lastName: customer.lastName || '',
      phone: customer.phone || '',
      email: customer.email || '',
      gender: customer.gender || 'MALE',
      dateBorn: customer.dateBorn ? customer.dateBorn.split('T')[0] : '',
      status: customer.status || 'ACTIVE'
    });
    setIsEditing(false);
  }, [customer]);

  // Tải lịch sử đặt phòng của khách hàng
  useEffect(() => {
    setLoadingBookings(true);
    axios.get(`${API_URL}/manager/customers/${customer.accountID}/bookings`)
      .then(res => setBookings(Array.isArray(res.data) ? res.data : []))
      .catch(console.error)
      .finally(() => setLoadingBookings(false));
  }, [customer.accountID]);

  // Lưu thông tin sau khi chỉnh sửa
  const handleSave = () => {
    if (!form.firstName.trim() || !form.lastName.trim()) {
      notify('Vui lòng nhập đầy đủ Họ và Tên!');
      return;
    }
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      notify('Email không đúng định dạng!');
      return;
    }
    if (form.phone.trim() && !/^0\d{9}$/.test(form.phone.trim())) {
      notify('Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0!');
      return;
    }
    if (form.status !== customer.status) {
      const nextLabel = statusMeta(ACCOUNT_STATUS, form.status).label;
      if (!window.confirm(`Bạn có chắc muốn đổi trạng thái tài khoản "${customer.customerName}" sang "${nextLabel}"?`)) {
        return;
      }
    }
    setSaving(true);
    axios.put(`${API_URL}/manager/customers/${customer.accountID}`, {
      ...form,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      dateBorn: form.dateBorn || null
    })
      .then(() => {
        notify('Cập nhật thông tin khách hàng thành công!');
        setIsEditing(false);
        onStatusChange();
      })
      .catch(err => {
        console.error('Lỗi cập nhật khách hàng:', err);
        notify(err.response?.data?.message || 'Không thể lưu thay đổi!');
      })
      .finally(() => setSaving(false));
  };

  // Đổi nhanh trạng thái tài khoản: Khóa (BANNED) / Vô hiệu hóa (INACTIVE) / Mở khóa (ACTIVE)
  const handleChangeStatus = (nextStatus: 'ACTIVE' | 'INACTIVE' | 'BANNED', label: string) => {
    const confirmMsg = `Bạn có chắc muốn ${label} tài khoản "${customer.customerName}"?`;
    if (!window.confirm(confirmMsg)) return;

    axios.put(`${API_URL}/manager/customers/${customer.accountID}/status?status=${nextStatus}`)
      .then(() => {
        notify(`Đã ${label} tài khoản khách hàng.`);
        onStatusChange();
      })
      .catch(err => {
        console.error('Lỗi đổi trạng thái:', err);
        notify(err.response?.data?.message || 'Không thể cập nhật trạng thái tài khoản!');
      });
  };

  const initials = (customer.customerName || 'KH').split(' ').slice(-2).map(x => x[0]).join('').toUpperCase();

  return (
    <div className="overlay" onMouseDown={e => e.target === e.currentTarget && close()}>
      <aside className="drawer">
        <header>
          <div>
            <p>{isEditing ? 'CHỈNH SỬA HỒ SƠ' : 'HỒ SƠ KHÁCH HÀNG'} #{customer.accountID}</p>
            <h2>{customer.customerName}</h2>
          </div>
          <button className="close" onClick={close}>×</button>
        </header>

        <div className="drawer-body">
          {isEditing ? (
            /* --- FORM CHỈNH SỬA (dùng .form-grid có sẵn của hệ thống) --- */
            <div className="form-grid" style={{ padding: 0 }}>
              <label>
                Họ *
                <input
                  value={form.firstName}
                  onChange={e => updateForm('firstName', e.target.value)}
                  placeholder="VD: Nguyễn Văn"
                />
              </label>

              <label>
                Tên *
                <input
                  value={form.lastName}
                  onChange={e => updateForm('lastName', e.target.value)}
                  placeholder="VD: An"
                />
              </label>

              <label>
                Số điện thoại
                <input
                  value={form.phone}
                  onChange={e => updateForm('phone', e.target.value)}
                  placeholder="0901234567"
                />
              </label>

              <label>
                Email
                <input
                  type="email"
                  value={form.email}
                  onChange={e => updateForm('email', e.target.value)}
                  placeholder="email@example.com"
                />
              </label>

              <label>
                Giới tính
                <select value={form.gender} onChange={e => updateForm('gender', e.target.value)}>
                  <option value="MALE">Nam</option>
                  <option value="FEMALE">Nữ</option>
                  <option value="OTHER">Khác</option>
                </select>
              </label>

              <label>
                Ngày sinh
                <input
                  type="date"
                  value={form.dateBorn}
                  onChange={e => updateForm('dateBorn', e.target.value)}
                />
              </label>

              <label className="wide">
                Trạng thái tài khoản
                <select value={form.status} onChange={e => updateForm('status', e.target.value)}>
                  {statusOptions(ACCOUNT_STATUS).map(o => (
                    <option key={o.value} value={o.value}>{o.label} ({o.value})</option>
                  ))}
                </select>
              </label>
            </div>
          ) : (
            /* --- CHẾ ĐỘ XEM CHI TIẾT (dùng .info-grid có sẵn của hệ thống) --- */
            <>
              <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginBottom: 20 }}>
                <span className="avatar" style={{ width: 48, height: 48, fontSize: 16 }}>{initials}</span>
                <div>
                  <b style={{ fontSize: 16, display: 'block' }}>{customer.customerName}</b>
                  <small style={{ color: '#64748b' }}>@{customer.userName} · Thành viên</small>
                  <div style={{ marginTop: 4 }}>
                    <Badge tone={statusMeta(ACCOUNT_STATUS, customer.status).tone}>
                      {statusMeta(ACCOUNT_STATUS, customer.status).label}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="info-grid">
                <div>
                  <label>Số điện thoại</label>
                  <b>{customer.phone || 'Chưa cập nhật'}</b>
                </div>
                <div>
                  <label>Email</label>
                  <b>{customer.email || 'Chưa cập nhật'}</b>
                </div>
                <div>
                  <label>Giới tính</label>
                  <b>
                    {customer.gender === 'MALE'
                      ? 'Nam'
                      : customer.gender === 'FEMALE'
                        ? 'Nữ'
                        : customer.gender === 'OTHER'
                          ? 'Khác'
                          : 'Chưa cập nhật'}
                  </b>
                </div>
                <div>
                  <label>Ngày sinh</label>
                  <b>{customer.dateBorn ? new Date(customer.dateBorn).toLocaleDateString('vi-VN') : '—'}</b>
                </div>
                <div>
                  <label>Ngày tham gia</label>
                  <b>{customer.createdAt ? new Date(customer.createdAt).toLocaleDateString('vi-VN') : '—'}</b>
                </div>
                <div>
                  <label>Tổng chi tiêu</label>
                  <b style={{ color: '#059669' }}>{Number(customer.totalSpent || 0).toLocaleString('vi-VN')} ₫</b>
                </div>
              </div>

              {/* Lịch sử lưu trú */}
              <div style={{ marginTop: 24 }}>
                <h4 style={{ margin: '0 0 12px', fontSize: 13, color: '#1e293b' }}>
                  Lịch sử lưu trú ({bookings.length} lần)
                </h4>

                {loadingBookings ? (
                  <p style={{ color: '#94a3b8', fontSize: 12 }}>Đang tải lịch sử...</p>
                ) : bookings.length === 0 ? (
                  <p style={{ color: '#94a3b8', fontSize: 12 }}>Khách chưa có đơn đặt phòng nào.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {bookings.map(b => (
                      <div
                        key={b.bookingID}
                        onClick={() => {
                          if (!onOpenReservation) return;
                          close();
                          onOpenReservation(b);
                        }}
                        title={onOpenReservation ? 'Bấm để xem chi tiết đơn đặt phòng' : undefined}
                        style={{
                          background: '#f8fafc',
                          padding: 12,
                          borderRadius: 8,
                          border: '1px solid #e2e8f0',
                          cursor: onOpenReservation ? 'pointer' : 'default',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                          <b>Đơn #{b.bookingID} · Phòng {b.roomNumber}</b>
                          <Badge tone={statusMeta(BOOKING_STATUS, b.status).tone}>
                            {statusMeta(BOOKING_STATUS, b.status).label}
                          </Badge>
                        </div>
                        <div style={{ fontSize: 11, color: '#64748b' }}>
                          {b.checkInDate} → {b.checkOutDate}
                        </div>
                        <div style={{ fontSize: 12, fontWeight: 600, color: '#0f172a', marginTop: 4 }}>
                          {Number(b.grandTotalAmount ?? b.totalOfBooking ?? 0).toLocaleString('vi-VN')} ₫
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        <footer>
          {isEditing ? (
            <>
              <Button tone="secondary" onClick={() => setIsEditing(false)} disabled={saving}>Hủy</Button>
              <Button onClick={handleSave} disabled={saving}>
                {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
              </Button>
            </>
          ) : (
            <>
              <Button tone="primary" onClick={() => setIsEditing(true)}>
                Chỉnh sửa hồ sơ
              </Button>
              {customer.status !== 'INACTIVE' && (
                <Button
                  tone="secondary"
                  onClick={() => handleChangeStatus('INACTIVE', 'vô hiệu hóa')}
                >
                  Vô hiệu hóa
                </Button>
              )}
              {customer.status !== 'BANNED' && (
                <Button
                  tone="danger"
                  onClick={() => handleChangeStatus('BANNED', 'khóa')}
                >
                  Khóa tài khoản
                </Button>
              )}
              {customer.status !== 'ACTIVE' && (
                <Button
                  tone="primary"
                  onClick={() => handleChangeStatus('ACTIVE', 'mở khóa')}
                >
                  Mở khóa
                </Button>
              )}
              <Button tone="secondary" onClick={close}>Đóng</Button>
            </>
          )}
        </footer>
      </aside>
    </div>
  );
}
