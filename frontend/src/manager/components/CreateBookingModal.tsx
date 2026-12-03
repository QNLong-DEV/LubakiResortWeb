import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from './UI';
import { CustomerDTO } from '../types';
import { API_URL, getErrorMessage, toLocalDateString } from '../utils/managerAuth';
import { calculateRoomStayTotal } from '../../shared/roomPricing';

interface RoomOption {
  id: number;
  roomNumber: string;
  roomName: string;
  basePrice: number;
  roomTypeName?: string;
  maxCapacity?: number;
  status?: string;
  available?: boolean | null;
}

function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return toLocalDateString(new Date(Date.now() + days * 86400000));
  const date = new Date(y, m - 1, d + days);
  return toLocalDateString(date);
}

export function CreateBookingModal({
  close,
  onSuccess,
  toast
}: {
  close: () => void;
  onSuccess: () => void;
  toast: (msg: string) => void;
}) {
  const [rooms, setRooms] = useState<RoomOption[]>([]);
  const [customers, setCustomers] = useState<CustomerDTO[]>([]);
  const [accountId, setAccountId] = useState<number | ''>('');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [roomId, setRoomId] = useState<number>(0);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [roomsError, setRoomsError] = useState('');
  const [customersError, setCustomersError] = useState('');
  
  // Mặc định ngày hôm nay và ngày mai theo giờ máy hiện tại
  const today = toLocalDateString(new Date());
  const tomorrow = toLocalDateString(new Date(Date.now() + 86400000));
  const [checkInDate, setCheckInDate] = useState(today);
  const [checkOutDate, setCheckOutDate] = useState(tomorrow);
  const [amountOfPeople, setAmountOfPeople] = useState(2);
  const [submitting, setSubmitting] = useState(false);
  const [showCreateConfirm, setShowCreateConfirm] = useState(false);

  useEffect(() => {
    axios.get<CustomerDTO[]>(`${API_URL}/manager/customers`)
      .then(res => {
        setCustomersError('');
        const list = (Array.isArray(res.data) ? res.data : []).filter(
          (c) => !c.status || c.status === 'ACTIVE'
        );
        setCustomers(list);
        if (list.length > 0) {
          setAccountId(list[0].accountID);
          setCustomerName(list[0].customerName || '');
          setPhone(list[0].phone || '');
          setEmail(list[0].email || '');
        }
      })
      .catch(err => {
        console.warn('Không tải được danh sách khách hàng:', err);
        const msg = getErrorMessage(err, 'Không tải được danh sách khách hàng từ máy chủ.');
        setCustomersError(msg);
        toast(msg);
      });
  }, []);

  useEffect(() => {
    let active = true;
    const fetchRooms = async () => {
      setLoadingRooms(true);
      setRoomsError('');
      try {
        let res;
        if (checkInDate && checkOutDate && checkOutDate > checkInDate) {
          try {
            res = await axios.get(`${API_URL}/rooms`, {
              params: { checkIn: checkInDate, checkOut: checkOutDate },
            });
          } catch {
            res = await axios.get(`${API_URL}/manager/bookings/rooms`);
          }
        } else {
          try {
            res = await axios.get(`${API_URL}/manager/bookings/rooms`);
          } catch {
            res = await axios.get(`${API_URL}/rooms`);
          }
        }

        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data : [];
        const mapped: RoomOption[] = list.map((r: any) => ({
          id: Number(r.id ?? r.roomID ?? r.roomId),
          roomNumber: String(r.roomNumber || ''),
          roomName: r.roomName || r.roomTypeName || `Phòng ${r.roomNumber}`,
          basePrice: Number(r.basePrice || 0),
          roomTypeName: r.roomTypeName || (r.roomType ? r.roomType.typeName : ''),
          maxCapacity: r.maxCapacity != null ? Number(r.maxCapacity) : undefined,
          status: r.status || 'ACTIVE',
          available: r.available ?? null,
        }))
          // Chỉ giữ phòng đang hoạt động và còn trống trong khoảng ngày đã chọn
          .filter((r: RoomOption) => r.status === 'ACTIVE' && r.available !== false);

        setRooms(mapped);
        if (mapped.length > 0) {
          setRoomId(prev => (mapped.some(r => r.id === prev) ? prev : mapped[0].id));
        } else {
          setRoomId(0);
        }
      } catch (err) {
        if (!active) return;
        console.warn('Không tải được danh sách phòng từ server:', err);
        const msg = getErrorMessage(err, 'Không tải được danh sách phòng từ máy chủ.');
        setRooms([]);
        setRoomId(0);
        setRoomsError(msg);
        toast(msg);
      } finally {
        if (active) setLoadingRooms(false);
      }
    };

    fetchRooms();
    return () => {
      active = false;
    };
  }, [checkInDate, checkOutDate]);

  const selectedRoom = rooms.find(r => r.id === roomId);
  const maxGuests = selectedRoom?.maxCapacity || 10;
  const stayPrice = calculateRoomStayTotal(selectedRoom?.basePrice || 0, checkInDate, checkOutDate);
  const nights = Math.max(1, stayPrice.nights);
  const estimatedRoomTotal = stayPrice.total || (selectedRoom?.basePrice || 0) * nights;
  const estimatedVat = Math.round(estimatedRoomTotal * 0.08);
  const estimatedGrandTotal = estimatedRoomTotal + estimatedVat;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountId) {
      toast('Vui lòng chọn tài khoản khách hàng');
      return;
    }
    if (!customerName.trim()) {
      toast('Vui lòng nhập tên khách hàng');
      return;
    }
    if (!roomId || !selectedRoom) {
      toast('Không có phòng trống khả dụng trong khoảng ngày đã chọn');
      return;
    }
    if (checkInDate < today) {
      toast('Ngày nhận phòng không được ở trong quá khứ');
      return;
    }
    if (checkOutDate <= checkInDate) {
      toast('Ngày trả phòng phải sau ngày nhận phòng');
      return;
    }
    if (amountOfPeople < 1 || amountOfPeople > maxGuests) {
      toast(`Số lượng khách phải từ 1 đến ${maxGuests} người theo sức chứa của phòng`);
      return;
    }

    // Hiện hộp thoại xác nhận trước khi gửi tạo đơn
    setShowCreateConfirm(true);
  };

  const handleConfirmCreate = () => {
    setSubmitting(true);
    axios.post(`${API_URL}/manager/bookings`, {
      accountId: Number(accountId),
      nameOfCustomer: customerName.trim(),
      phoneOfCustomer: phone.trim(),
      emailOfCustomer: email.trim(),
      roomId: Number(roomId),
      checkInDate,
      checkOutDate,
      amountOfPeople: Number(amountOfPeople)
      // Không gửi status: đơn mới luôn là PENDING (chờ thanh toán)
    })
      .then(() => {
        toast('Tạo đặt phòng mới thành công!');
        setShowCreateConfirm(false);
        onSuccess();
        close();
      })
      .catch(err => {
        console.error('Lỗi khi tạo đặt phòng:', err);
        setShowCreateConfirm(false);
        toast(getErrorMessage(err, 'Không thể tạo đặt phòng, vui lòng thử lại.'));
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
          {(roomsError || customersError) && (
            <div style={{
              margin: '14px 24px 0',
              padding: '10px 14px',
              backgroundColor: '#fee2e2',
              color: '#991b1b',
              borderRadius: 8,
              fontSize: 13
            }}>
              {roomsError || customersError}
            </div>
          )}
          <div className="form-grid">
            <label className="wide">
              Tài khoản khách hàng *
              <select
                required
                value={accountId}
                onChange={e => {
                  const id = Number(e.target.value);
                  setAccountId(id);
                  const found = customers.find(c => c.accountID === id);
                  if (found) {
                    setCustomerName(found.customerName || '');
                    setPhone(found.phone || '');
                    setEmail(found.email || '');
                  }
                }}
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
                <option value="">-- Chọn tài khoản khách hàng --</option>
                {customers.map(c => (
                  <option key={c.accountID} value={c.accountID}>
                    KH-{c.accountID} · {c.customerName} ({c.phone || c.email || c.userName})
                  </option>
                ))}
              </select>
            </label>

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
              Chọn phòng lưu trú * ({rooms.length} phòng trống khả dụng)
              <select
                required
                value={roomId || ''}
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
                {loadingRooms ? (
                  <option value="">Đang tải danh sách phòng...</option>
                ) : roomsError ? (
                  <option value="">Không tải được danh sách phòng</option>
                ) : rooms.length === 0 ? (
                  <option value="">Không có phòng trống trong khoảng ngày này</option>
                ) : (
                  rooms.map(r => (
                    <option key={r.id} value={r.id}>
                      Phòng {r.roomNumber} - {r.roomName} ({Number(r.basePrice).toLocaleString('vi-VN')} đ/đêm{r.maxCapacity ? ` · Tối đa ${r.maxCapacity} khách` : ''})
                    </option>
                  ))
                )}
              </select>
            </label>

            <label>
              Ngày nhận phòng *
              <input
                type="date"
                required
                min={today}
                value={checkInDate}
                onChange={e => {
                  const nextIn = e.target.value;
                  setCheckInDate(nextIn);
                  if (nextIn && checkOutDate <= nextIn) {
                    setCheckOutDate(addDaysIso(nextIn, 1));
                  }
                }}
              />
            </label>

            <label>
              Ngày trả phòng *
              <input
                type="date"
                required
                min={checkInDate ? addDaysIso(checkInDate, 1) : tomorrow}
                value={checkOutDate}
                onChange={e => setCheckOutDate(e.target.value)}
              />
            </label>

            <label>
              Số lượng khách (tối đa {maxGuests})
              <input
                type="number"
                min="1"
                max={maxGuests}
                value={amountOfPeople}
                onChange={e => setAmountOfPeople(Number(e.target.value))}
              />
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
                <span style={{ color: '#64748b' }}>
                  Tiền phòng ({nights} đêm · giá gốc {Number(selectedRoom?.basePrice || 0).toLocaleString('vi-VN')} đ):
                </span>
                <span style={{ color: '#0f172a' }}>{estimatedRoomTotal.toLocaleString('vi-VN')} đ</span>
              </div>
              {(stayPrice.hasWeekend || stayPrice.hasHoliday) && (
                <div style={{ fontSize: 11.5, color: '#b45309', marginBottom: 6 }}>
                  Đã áp dụng phụ thu theo ngày (QTA-05): {[stayPrice.hasWeekend && 'Cuối tuần T6–CN 120%', stayPrice.hasHoliday && 'Ngày lễ 150%'].filter(Boolean).join(', ')}.
                </div>
              )}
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
            <Button type="submit" tone="primary" disabled={submitting || loadingRooms || !!roomsError || !roomId}>
              {submitting ? 'Đang tạo...' : 'Xác nhận tạo đơn'}
            </Button>
          </footer>
        </form>
      </div>

      {/* Hộp thoại xác nhận tạo đơn tại quầy */}
      {showCreateConfirm && (
        <div
          className="overlay"
          style={{ zIndex: 30 }}
          onMouseDown={e => !submitting && e.target === e.currentTarget && setShowCreateConfirm(false)}
        >
          <div className="modal" style={{ maxWidth: 420 }}>
            <header>
              <div>
                <p>TẠO ĐƠN TẠI QUẦY</p>
                <h2>Xác nhận tạo đặt phòng</h2>
              </div>
              <button
                className="close"
                type="button"
                disabled={submitting}
                onClick={() => setShowCreateConfirm(false)}
              >
                ×
              </button>
            </header>

            <div style={{ padding: '20px 24px', fontSize: 13, color: '#334155', lineHeight: 1.6 }}>
              <p style={{ margin: '0 0 10px' }}>
                Đơn sẽ được tạo ở trạng thái <b>Chờ thanh toán</b>. Sau khi thu tiền tại quầy, bạn có thể bấm xác nhận trong chi tiết đơn.
              </p>
              <div style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: 8,
                padding: '10px 14px',
                fontSize: 13
              }}>
                <div>Khách hàng: <b>{customerName.trim()}</b></div>
                <div>Email: <b>{email.trim() || '—'}</b></div>
                <div>Phòng: <b>Phòng {selectedRoom?.roomNumber} - {selectedRoom?.roomName}</b></div>
                <div>Tổng tiền dự kiến: <b style={{ color: '#0d9488' }}>{estimatedGrandTotal.toLocaleString('vi-VN')} đ</b></div>
              </div>
            </div>

            <footer>
              <Button
                tone="secondary"
                type="button"
                disabled={submitting}
                onClick={() => setShowCreateConfirm(false)}
              >
                Hủy
              </Button>
              <Button
                tone="primary"
                type="button"
                disabled={submitting}
                onClick={handleConfirmCreate}
              >
                {submitting ? 'Đang xử lý...' : 'Tạo đơn'}
              </Button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}
