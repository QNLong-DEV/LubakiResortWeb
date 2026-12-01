import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { RoomDetailDTO } from '../types';
import { Button, Badge } from './UI';
import { getRoomThumbnail } from '../screens/RoomsScreen';
import { ROOM_STATUS, statusMeta, statusOptions } from '../statuses';
import { API_URL, getErrorMessage } from '../utils/managerAuth';

function getRoomStatusBadge(status?: string) {
  return statusMeta(ROOM_STATUS, status?.toUpperCase());
}

export function RoomDrawer({
  roomId,
  close,
  onSuccess,
  toast
}: {
  roomId: number;
  close: () => void;
  onSuccess: () => void;
  toast: (msg: string) => void;
}) {
  const [detail, setDetail] = useState<RoomDetailDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Chế độ chỉnh sửa
  const [isEditing, setIsEditing] = useState(false);
  const [roomNumber, setRoomNumber] = useState('');
  const [roomName, setRoomName] = useState('');
  const [roomTypeId, setRoomTypeId] = useState<number | undefined>(undefined);
  const [roomTypes, setRoomTypes] = useState<{ id: number; name: string }[]>([]);
  const [basePrice, setBasePrice] = useState<number>(0);
  const [status, setStatus] = useState('ACTIVE');
  const [imageUrl, setImageUrl] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Gọi API lấy dữ liệu chi tiết phòng từ backend
  const fetchDetail = () => {
    setLoading(true);
    setError('');
    axios.get<RoomDetailDTO>(`${API_URL}/manager/rooms/${roomId}`)
      .then(res => {
        setDetail(res.data);
        // Nạp sẵn dữ liệu vào form chỉnh sửa
        setRoomNumber(res.data.roomNumber || '');
        setRoomName(res.data.roomName || '');
        setRoomTypeId(res.data.roomTypeID);
        setBasePrice(res.data.basePrice || 0);
        setStatus(res.data.status || 'ACTIVE');
        setImageUrl(res.data.imageUrl || '');
        setDescription(res.data.description || '');
      })
      .catch(err => {
        console.error('Lỗi tải chi tiết phòng:', err);
        setError('Không thể tải thông tin chi tiết của phòng này.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    axios.get(`${API_URL}/manager/rooms/room-types`)
      .then(res => {
        if (Array.isArray(res.data)) {
          setRoomTypes(res.data.map((rt: any) => ({
            id: Number(rt.id ?? rt.roomTypeID),
            name: String(rt.name ?? rt.typeName ?? ''),
          })));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (roomId) {
      fetchDetail();
    }
  }, [roomId]);

  // Cập nhật thông tin phòng (gọi PUT /api/manager/rooms/{id})
  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomNumber.trim()) {
      toast('Vui lòng nhập số phòng!');
      return;
    }
    if (!basePrice || basePrice <= 0) {
      toast('Vui lòng nhập đơn giá hợp lệ!');
      return;
    }

    setSubmitting(true);
    axios.put(`${API_URL}/manager/rooms/${roomId}`, {
      roomNumber: roomNumber.trim(),
      roomName: roomName.trim(),
      basePrice: Number(basePrice),
      status: status,
      imageUrl: imageUrl.trim() || null,
      description: description.trim(),
      floorId: detail?.floorID,
      roomTypeId: roomTypeId ?? detail?.roomTypeID
    })
      .then(() => {
        toast('Cập nhật thông tin phòng thành công!');
        setIsEditing(false);
        fetchDetail();
        onSuccess();
      })
      .catch(err => {
        console.error('Lỗi cập nhật phòng:', err);
        toast(getErrorMessage(err, 'Cập nhật thất bại, vui lòng kiểm tra lại!'));
      })
      .finally(() => setSubmitting(false));
  };

  // Đổi trạng thái nhanh 1-chạm (vd: Sẵn sàng <-> Bảo trì)
  const handleQuickStatus = (newStatus: string, msg: string) => {
    if (!detail) return;
    setSubmitting(true);
    axios.put(`${API_URL}/manager/rooms/${roomId}`, {
      roomNumber: detail.roomNumber,
      roomName: detail.roomName,
      basePrice: detail.basePrice,
      status: newStatus,
      description: detail.description,
      floorId: detail.floorID,
      roomTypeId: detail.roomTypeID
    })
      .then(() => {
        toast(msg);
        fetchDetail();
        onSuccess();
      })
      .catch(err => {
        console.error('Lỗi đổi trạng thái:', err);
        toast(getErrorMessage(err, 'Không thể đổi trạng thái, vui lòng thử lại!'));
      })
      .finally(() => setSubmitting(false));
  };

  const badge = getRoomStatusBadge(detail?.status);

  return (
    <div className="overlay" onMouseDown={e => e.target === e.currentTarget && close()}>
      <aside className="drawer">
        <header>
          <div>
            <p>QUẢN LÝ PHÒNG</p>
            <h2>Phòng #{detail?.roomNumber || roomId}</h2>
          </div>
          <button className="close" onClick={close} type="button">×</button>
        </header>

        {loading ? (
          <div className="drawer-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
            <p style={{ color: '#888', fontStyle: 'italic' }}>Đang nạp chi tiết phòng từ máy chủ...</p>
          </div>
        ) : error || !detail ? (
          <div className="drawer-body" style={{ padding: 24 }}>
            <div style={{ color: '#e53e3e', marginBottom: 12 }}>{error || 'Không tìm thấy dữ liệu phòng.'}</div>
            <Button onClick={fetchDetail}>Thử lại</Button>
          </div>
        ) : !isEditing ? (
          /* ================= CHẾ ĐỘ XEM CHI TIẾT (VIEW MODE) ================= */
          <>
            <div className="drawer-body">
              {/* Thanh trạng thái */}
              <div className="status-panel">
                <Badge tone={badge.tone}>{badge.label}</Badge>
                <span>Mã phòng: <b>#{detail.roomID}</b></span>
              </div>

              {/* Thẻ hiển thị khách đang ở hiện tại (nếu có) */}
              {detail.currentCustomerName ? (
                <div style={{
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  borderRadius: 8,
                  padding: '12px 14px',
                  margin: '12px 0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12
                }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#22c55e' }}/>
                  <div>
                    <span style={{ fontSize: 12, color: '#166534', fontWeight: 600, textTransform: 'uppercase' }}>
                      Khách đang lưu trú hiện tại:
                    </span>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#14532d' }}>
                      {detail.currentCustomerName} <span style={{ fontWeight: 400, fontSize: 13, color: '#15803d' }}>(Đơn #{detail.currentBookingID})</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div style={{
                  background: '#f8fafc',
                  border: '1px dashed #cbd5e1',
                  borderRadius: 8,
                  padding: '8px 12px',
                  margin: '12px 0',
                  fontSize: 12.5,
                  color: '#64748b'
                }}>
                  Phòng hiện chưa có khách lưu trú hôm nay
                </div>
              )}

              {/* Ảnh đại diện phòng */}
              <div style={{ borderRadius: 8, overflow: 'hidden', height: 210, background: '#e2e8f0', marginBottom: 16 }}>
                <img
                  src={getRoomThumbnail(detail.imageUrl, detail.roomTypeName)}
                  alt={detail.roomNumber}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = getRoomThumbnail(null, detail.roomTypeName);
                  }}
                />
              </div>

              {/* Thông tin phòng */}
              <section>
                <h3>Thông tin cơ bản & Vị trí</h3>
                <div className="info-grid">
                  <label>Số phòng<b>Phòng {detail.roomNumber}</b></label>
                  <label>Tên hiển thị<b>{detail.roomName || 'Tiêu chuẩn'}</b></label>
                  <label>Hạng phòng<b>{detail.roomTypeName || 'Tiêu chuẩn'}</b></label>
                  <label>Sức chứa tối đa<b>{detail.maxCapacity || 2} khách</b></label>
                  <label>Vị trí khu vực<b>{detail.zoneName || 'Khu chính'}</b></label>
                  <label>Tầng<b>Tầng {detail.floorNumber || 1}</b></label>
                  <label>Đơn giá niêm yết<b style={{ color: '#0d9488', fontSize: 15 }}>{Number(detail.basePrice).toLocaleString('vi-VN')} ₫ / đêm</b></label>
                  <label>Tổng lượt khách đã đặt<b>{detail.totalBookings || 0} lượt</b></label>
                </div>
              </section>

              {/* Đặc điểm phân khu */}
              {detail.zoneDescription && (
                <section>
                  <h3>Đặc điểm phân khu</h3>
                  <p style={{ color: '#475569', fontSize: 13, lineHeight: 1.5, margin: 0 }}>
                    {detail.zoneDescription}
                  </p>
                </section>
              )}

              {/* Mô tả chi tiết tiện ích */}
              <section>
                <h3>Mô tả tiện ích phòng</h3>
                <p style={{ color: '#475569', fontSize: 13.5, lineHeight: 1.6, margin: 0 }}>
                  {detail.description || 'Chưa có thông tin mô tả chi tiết cho phòng này.'}
                </p>
              </section>
            </div>

            <footer>
              {detail.status === 'ACTIVE' && (
                <Button 
                  tone="secondary" 
                  onClick={() => handleQuickStatus('OUT_OF_SERVICE', 'Đã chuyển phòng sang trạng thái Bảo trì')}
                  disabled={submitting}
                >
                  Chuyển sang bảo trì
                </Button>
              )}
              {detail.status === 'OUT_OF_SERVICE' && (
                <Button 
                  tone="secondary" 
                  onClick={() => handleQuickStatus('ACTIVE', 'Phòng đã sẵn sàng đón khách')}
                  disabled={submitting}
                >
                  Đã dọn dẹp xong
                </Button>
              )}
              <div className="spacer"/>
              <Button onClick={() => setIsEditing(true)}>
                Chỉnh sửa phòng
              </Button>
            </footer>
          </>
        ) : (
          /* ================= CHẾ ĐỘ CHỈNH SỬA (EDIT MODE) ================= */
          <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            <div className="drawer-body">
              <div className="status-panel" style={{ background: '#fefce8', borderColor: '#fef08a' }}>
                <span style={{ color: '#854d0e', fontWeight: 600 }}>
                  Chỉnh sửa thông tin phòng #{detail.roomNumber}
                </span>
              </div>

              <div className="form-grid" style={{ marginTop: 16 }}>
                <label>
                  Số phòng *
                  <input
                    required
                    value={roomNumber}
                    onChange={e => setRoomNumber(e.target.value)}
                    placeholder="VD: A101"
                  />
                </label>

                <label>
                  Trạng thái hoạt động
                  <select
                    value={status}
                    onChange={e => setStatus(e.target.value)}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #cbd5e1' }}
                  >
                    {statusOptions(ROOM_STATUS).map(o => (
                      <option key={o.value} value={o.value}>{o.label} ({o.value})</option>
                    ))}
                  </select>
                </label>

                <label className="wide">
                  Tên phòng
                  <input
                    value={roomName}
                    onChange={e => setRoomName(e.target.value)}
                    placeholder="VD: Deluxe Garden View"
                  />
                </label>

                {roomTypes.length > 0 && (
                  <label className="wide">
                    Loại phòng
                    <select
                      value={roomTypeId ?? detail.roomTypeID}
                      onChange={e => setRoomTypeId(Number(e.target.value))}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #cbd5e1' }}
                    >
                      {roomTypes.map(rt => (
                        <option key={rt.id} value={rt.id}>{rt.name}</option>
                      ))}
                    </select>
                  </label>
                )}

                <label className="wide">
                  Đơn giá lưu trú (₫ / đêm) *
                  <input
                    required
                    type="number"
                    min="100000"
                    step="50000"
                    value={basePrice}
                    onChange={e => setBasePrice(Number(e.target.value))}
                  />
                </label>

                <label className="wide">
                  Hình ảnh phòng (URL)
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={e => setImageUrl(e.target.value)}
                    placeholder="Dán link ảnh phòng (để trống nếu giữ nguyên)"
                  />
                </label>

                <label className="wide">
                  Mô tả chi tiết phòng
                  <textarea
                    rows={4}
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="Nhập mô tả tiện ích, hướng nhìn ban công..."
                  />
                </label>
              </div>
            </div>

            <footer>
              <Button tone="secondary" type="button" onClick={() => setIsEditing(false)}>
                Hủy bỏ
              </Button>
              <div className="spacer"/>
              <Button type="submit" tone="primary" disabled={submitting}>
                {submitting ? 'Đang lưu...' : 'Lưu thay đổi'}
              </Button>
            </footer>
          </form>
        )}
      </aside>
    </div>
  );
}
