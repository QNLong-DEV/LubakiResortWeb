import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { RoomDetailDTO } from '../types';
import { Button, Badge } from './UI';
import { getRoomThumbnail, resolveRoomImageUrl } from '../screens/RoomsScreen';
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
  const [gallery, setGallery] = useState<{ id: number; imgUrl: string }[]>([]);
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const resetFormFromDetail = (data: RoomDetailDTO) => {
    setRoomNumber(data.roomNumber || '');
    setRoomName(data.roomName || '');
    setRoomTypeId(data.roomTypeID);
    setBasePrice(data.basePrice || 0);
    setStatus(data.status || 'ACTIVE');
    setImageUrl(data.imageUrl || '');
    setDescription(data.description || '');
  };

  // Gọi API lấy dữ liệu chi tiết phòng và album ảnh từ backend
  const fetchDetail = () => {
    setLoading(true);
    setError('');
    Promise.all([
      axios.get<RoomDetailDTO>(`${API_URL}/manager/rooms/${roomId}`),
      axios.get<{ id: number; imgUrl: string }[]>(`${API_URL}/manager/rooms/${roomId}/images`).catch(() => ({ data: [] })),
    ])
      .then(([res, imgRes]) => {
        setDetail(res.data);
        setGallery(Array.isArray(imgRes.data) ? imgRes.data : []);
        resetFormFromDetail(res.data);
      })
      .catch(err => {
        console.error('Lỗi tải chi tiết phòng:', err);
        setError('Không thể tải thông tin chi tiết của phòng này.');
      })
      .finally(() => setLoading(false));
  };

  // Tải file ảnh từ máy lên server, rồi gắn vào album phòng (hoặc ô ảnh chính khi đang sửa)
  const handleUploadRoomFile = async (file: File, addToGallery: boolean) => {
    setUploadingPhoto(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const uploadRes = await axios.post<{ imgUrl: string }>(`${API_URL}/manager/rooms/upload-image`, formData);
      const uploadedUrl = uploadRes.data?.imgUrl;
      if (!uploadedUrl) return;

      if (addToGallery) {
        const saved = await axios.post<{ id: number; imgUrl: string }>(`${API_URL}/manager/rooms/${roomId}/images`, {
          imgUrl: uploadedUrl,
        });
        setGallery(prev => [...prev, saved.data]);
        toast('Đã thêm ảnh mới vào album phòng!');
        onSuccess();
      } else {
        setImageUrl(uploadedUrl);
        toast('Đã tải ảnh lên, bấm "Lưu thay đổi" để cập nhật.');
      }
    } catch (err) {
      toast(getErrorMessage(err, 'Không thể tải ảnh phòng lên.'));
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleAddPhotoByUrl = async () => {
    const trimmed = newPhotoUrl.trim();
    if (!trimmed) return;
    try {
      const saved = await axios.post<{ id: number; imgUrl: string }>(`${API_URL}/manager/rooms/${roomId}/images`, {
        imgUrl: trimmed,
      });
      setGallery(prev => [...prev, saved.data]);
      setNewPhotoUrl('');
      toast('Đã thêm ảnh vào album phòng!');
      onSuccess();
    } catch (err) {
      toast(getErrorMessage(err, 'Không thể thêm ảnh phòng.'));
    }
  };

  const handleDeleteGalleryPhoto = async (imageId: number) => {
    if (!window.confirm('Bạn có chắc muốn xóa ảnh này khỏi album phòng?')) return;
    try {
      await axios.delete(`${API_URL}/manager/rooms/${roomId}/images/${imageId}`);
      setGallery(prev => prev.filter(item => item.id !== imageId));
      toast('Đã xóa ảnh phòng.');
      onSuccess();
    } catch (err) {
      toast(getErrorMessage(err, 'Không thể xóa ảnh phòng.'));
    }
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
    if (detail && status !== detail.status) {
      const nextLabel = statusMeta(ROOM_STATUS, status).label;
      if (!window.confirm(`Xác nhận chuyển trạng thái phòng ${detail.roomNumber} sang "${nextLabel}"?`)) {
        return;
      }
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

  // Đổi trạng thái nhanh 1-chạm (có xác nhận theo SD-11 & UC39)
  const handleQuickStatus = (newStatus: string, msg: string) => {
    if (!detail) return;
    const nextLabel = statusMeta(ROOM_STATUS, newStatus).label;
    if (!window.confirm(`Bạn có chắc muốn chuyển phòng ${detail.roomNumber} sang "${nextLabel}"?`)) {
      return;
    }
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
              <div style={{ borderRadius: 8, overflow: 'hidden', height: 210, background: '#e2e8f0', marginBottom: 12 }}>
                <img
                  src={getRoomThumbnail(gallery[0]?.imgUrl || detail.imageUrl, detail.roomTypeName)}
                  alt={detail.roomNumber}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = getRoomThumbnail(null, detail.roomTypeName);
                  }}
                />
              </div>

              {/* Album ảnh phòng (UC38) */}
              <section>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <h3 style={{ margin: 0 }}>Album ảnh phòng ({gallery.length})</h3>
                  <label
                    style={{
                      padding: '4px 10px',
                      borderRadius: 6,
                      border: '1px solid #cbd5e1',
                      background: '#f8fafc',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: uploadingPhoto ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {uploadingPhoto ? 'Đang tải...' : '+ Tải ảnh từ máy'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={uploadingPhoto}
                      hidden
                      onChange={e => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (file) handleUploadRoomFile(file, true);
                      }}
                    />
                  </label>
                </div>

                {gallery.length > 0 ? (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 10 }}>
                    {gallery.map(img => (
                      <div key={img.id} style={{ position: 'relative', borderRadius: 6, overflow: 'hidden', height: 68, border: '1px solid #e2e8f0' }}>
                        <img
                          src={resolveRoomImageUrl(img.imgUrl) || getRoomThumbnail(null, detail.roomTypeName)}
                          alt="Ảnh phòng"
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        <button
                          type="button"
                          title="Xóa ảnh"
                          onClick={() => handleDeleteGalleryPhoto(img.id)}
                          style={{
                            position: 'absolute',
                            top: 4,
                            right: 4,
                            width: 20,
                            height: 20,
                            borderRadius: '50%',
                            border: 'none',
                            background: 'rgba(15, 23, 42, 0.72)',
                            color: '#fff',
                            cursor: 'pointer',
                            fontSize: 12,
                            lineHeight: '20px',
                          }}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ fontSize: 12, color: '#64748b', margin: '0 0 8px' }}>Chưa có ảnh nào trong album.</p>
                )}

                <div style={{ display: 'flex', gap: 6 }}>
                  <input
                    type="text"
                    value={newPhotoUrl}
                    onChange={e => setNewPhotoUrl(e.target.value)}
                    placeholder="Hoặc dán link ảnh để thêm vào album..."
                    style={{ flex: 1, padding: '6px 10px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 12.5 }}
                  />
                  <Button tone="secondary" type="button" onClick={handleAddPhotoByUrl} disabled={!newPhotoUrl.trim()}>
                    Thêm link
                  </Button>
                </div>
              </section>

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
              {detail.status === 'INACTIVE' && (
                <Button 
                  tone="secondary" 
                  onClick={() => handleQuickStatus('ACTIVE', 'Đã mở lại phòng đón khách')}
                  disabled={submitting}
                >
                  Mở lại hoạt động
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
                  Hình ảnh chính (URL hoặc tải file)
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input
                      type="text"
                      value={imageUrl}
                      onChange={e => setImageUrl(e.target.value)}
                      placeholder="Dán link ảnh phòng (để trống nếu giữ nguyên)"
                      style={{ flex: 1 }}
                    />
                    <label
                      style={{
                        padding: '8px 12px',
                        borderRadius: 8,
                        border: '1px solid #cbd5e1',
                        background: '#f8fafc',
                        fontSize: 12.5,
                        cursor: uploadingPhoto ? 'not-allowed' : 'pointer',
                        whiteSpace: 'nowrap',
                        margin: 0,
                      }}
                    >
                      {uploadingPhoto ? 'Đang tải...' : 'Tải ảnh'}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        disabled={uploadingPhoto}
                        hidden
                        onChange={e => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (file) handleUploadRoomFile(file, false);
                        }}
                      />
                    </label>
                  </div>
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
              <Button
                tone="secondary"
                type="button"
                onClick={() => {
                  if (detail) resetFormFromDetail(detail);
                  setIsEditing(false);
                }}
              >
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
