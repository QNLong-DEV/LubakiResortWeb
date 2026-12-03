import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from './UI';
import { DEFAULT_ROOM_IMAGES, resolveRoomImageUrl } from '../screens/RoomsScreen';
import { ROOM_STATUS, statusOptions } from '../statuses';
import { API_URL, getErrorMessage } from '../utils/managerAuth';

interface RoomTypeOption {
  id: number;
  name: string;
  maxCapacity?: number;
  basePrice?: number;
}

interface FloorOption {
  id: number;
  floorNumber: number;
  zoneId?: number;
  zoneName?: string;
}

export function CreateRoomModal({
  close,
  onSuccess,
  toast
}: {
  close: () => void;
  onSuccess: () => void;
  toast: (msg: string) => void;
}) {
  const [roomTypes, setRoomTypes] = useState<RoomTypeOption[]>([]);
  const [floors, setFloors] = useState<FloorOption[]>([]);
  const [loadingMeta, setLoadingMeta] = useState<boolean>(true);
  const [metaError, setMetaError] = useState<string>('');

  // Form states
  const [roomNumber, setRoomNumber] = useState('');
  const [roomName, setRoomName] = useState('');
  const [roomTypeId, setRoomTypeId] = useState<number>(0);
  const [floorId, setFloorId] = useState<number>(0);
  const [basePrice, setBasePrice] = useState<number>(800000);
  const [status, setStatus] = useState<string>('ACTIVE');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [uploadingImg, setUploadingImg] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Tải danh mục loại phòng và tầng/khu vực từ backend
  useEffect(() => {
    let active = true;
    setLoadingMeta(true);
    setMetaError('');

    Promise.all([
      axios.get(`${API_URL}/manager/rooms/room-types`),
      axios.get(`${API_URL}/manager/rooms/floors`),
    ])
      .then(([typesRes, floorsRes]) => {
        if (!active) return;

        const mappedTypes: RoomTypeOption[] = Array.isArray(typesRes.data)
          ? typesRes.data.map((item: any) => ({
              id: Number(item.id ?? item.roomTypeID),
              name: String(item.name ?? item.typeName),
              maxCapacity: item.maxCapacity ? Number(item.maxCapacity) : undefined,
              basePrice: item.basePrice ? Number(item.basePrice) : undefined,
            }))
          : [];

        const mappedFloors: FloorOption[] = Array.isArray(floorsRes.data)
          ? floorsRes.data.map((item: any) => ({
              id: Number(item.id ?? item.floorID),
              floorNumber: Number(item.floorNumber),
              zoneName: String(item.zoneName || 'Khu nghỉ dưỡng'),
            }))
          : [];

        setRoomTypes(mappedTypes);
        setFloors(mappedFloors);

        if (mappedTypes.length > 0) {
          setRoomTypeId(mappedTypes[0].id);
          if (mappedTypes[0].basePrice) setBasePrice(mappedTypes[0].basePrice);
        }
        if (mappedFloors.length > 0) {
          setFloorId(mappedFloors[0].id);
        }

        if (mappedTypes.length === 0 || mappedFloors.length === 0) {
          const msg = 'Không có dữ liệu loại phòng hoặc tầng/khu vực từ máy chủ.';
          setMetaError(msg);
          toast(msg);
        }
      })
      .catch(err => {
        if (!active) return;
        console.warn('Không tải được danh mục room-types / floors từ server:', err);
        const msg = getErrorMessage(err, 'Không tải được danh mục loại phòng hoặc tầng/khu vực từ máy chủ.');
        setRoomTypes([]);
        setFloors([]);
        setRoomTypeId(0);
        setFloorId(0);
        setMetaError(msg);
        toast(msg);
      })
      .finally(() => {
        if (active) setLoadingMeta(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Tự động cập nhật gợi ý giá khi đổi loại phòng
  const handleRoomTypeChange = (newTypeId: number) => {
    setRoomTypeId(newTypeId);
    const selected = roomTypes.find(rt => rt.id === newTypeId);
    if (selected && selected.basePrice) {
      setBasePrice(selected.basePrice);
    }
  };

  // Tìm URL ảnh đại diện hiển thị preview
  const currentTypeObj = roomTypes.find(rt => rt.id === roomTypeId);
  const typeKey = (currentTypeObj?.name || 'standard').toLowerCase();
  let defaultPreviewUrl = DEFAULT_ROOM_IMAGES.standard;
  for (const [k, url] of Object.entries(DEFAULT_ROOM_IMAGES)) {
    if (typeKey.includes(k)) {
      defaultPreviewUrl = url;
      break;
    }
  }
  const previewImg = resolveRoomImageUrl(imageUrl.trim()) || defaultPreviewUrl;

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingImg(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await axios.post<{ imgUrl: string }>(`${API_URL}/manager/rooms/upload-image`, formData);
      if (res.data?.imgUrl) {
        setImageUrl(res.data.imgUrl);
        toast('Đã tải ảnh phòng lên máy chủ.');
      }
    } catch (err) {
      toast(getErrorMessage(err, 'Không thể tải ảnh phòng lên.'));
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!roomNumber.trim()) {
      setErrorMessage('Vui lòng nhập mã số phòng (VD: A301, B203)');
      return;
    }
    if (!roomTypeId || !floorId) {
      setErrorMessage(metaError || 'Chưa tải được loại phòng hoặc tầng/khu vực hợp lệ.');
      return;
    }
    if (!basePrice || basePrice <= 0) {
      setErrorMessage('Vui lòng nhập giá phòng hợp lệ lớn hơn 0 ₫');
      return;
    }

    setSubmitting(true);

    const payload = {
      roomNumber: roomNumber.trim().toUpperCase(),
      roomName: roomName.trim() || `Phòng ${roomNumber.trim().toUpperCase()}`,
      basePrice: Number(basePrice),
      status: status,
      description: description.trim(),
      floorId: Number(floorId),
      roomTypeId: Number(roomTypeId),
      imageUrl: imageUrl.trim() || undefined
    };

    axios.post(`${API_URL}/manager/rooms`, payload)
      .then(() => {
        toast(`Đã thêm phòng ${roomNumber.trim().toUpperCase()} thành công!`);
        onSuccess();
        close();
      })
      .catch((err: any) => {
        console.error('Lỗi khi thêm phòng mới:', err);
        const msg = getErrorMessage(err, 'Không thể lưu phòng mới. Vui lòng kiểm tra lại thông tin!');
        if (typeof msg === 'string' && (msg.includes('Duplicate') || msg.includes('UQ_Rooms_roomNumber'))) {
          setErrorMessage(`Mã phòng "${roomNumber.trim().toUpperCase()}" đã tồn tại. Vui lòng chọn mã số khác!`);
        } else {
          setErrorMessage(msg);
        }
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

  return (
    <div className="overlay" onMouseDown={e => e.target === e.currentTarget && close()}>
      <div className="modal" style={{ maxWidth: 620, maxHeight: '90vh', overflowY: 'auto' }}>
        <header>
          <div>
            <p>QUẢN LÝ PHÒNG</p>
            <h2>Thêm phòng mới</h2>
          </div>
          <button className="close" onClick={close} type="button">×</button>
        </header>

        <form onSubmit={handleSubmit}>
          {(errorMessage || metaError) && (
            <div style={{
              margin: '16px 24px 0',
              padding: '10px 14px',
              backgroundColor: '#fee2e2',
              color: '#991b1b',
              borderRadius: 8,
              fontSize: 13,
              display: 'flex',
              alignItems: 'center',
              gap: 8
            }}>
              <span>⚠️</span>
              <span>{errorMessage || metaError}</span>
            </div>
          )}

          <div className="form-grid">
            {/* Mã phòng */}
            <label>
              Mã số phòng *
              <input
                required
                value={roomNumber}
                onChange={e => setRoomNumber(e.target.value)}
                placeholder="VD: A301, B203..."
                autoFocus
              />
            </label>

            {/* Tên phòng */}
            <label>
              Tên phòng
              <input
                value={roomName}
                onChange={e => setRoomName(e.target.value)}
                placeholder="VD: Deluxe Garden View 3"
              />
            </label>

            {/* Loại phòng */}
            <label>
              Loại phòng *
              <select
                value={roomTypeId || ''}
                onChange={e => handleRoomTypeChange(Number(e.target.value))}
                disabled={loadingMeta || roomTypes.length === 0}
              >
                {loadingMeta ? (
                  <option value="">Đang tải loại phòng...</option>
                ) : roomTypes.length === 0 ? (
                  <option value="">Không tải được loại phòng</option>
                ) : (
                  roomTypes.map(rt => (
                    <option key={rt.id} value={rt.id}>
                      {rt.name} {rt.maxCapacity ? `(Tối đa ${rt.maxCapacity} khách)` : ''}
                    </option>
                  ))
                )}
              </select>
            </label>

            {/* Tầng & Khu vực */}
            <label>
              Vị trí tầng & Khu vực *
              <select
                value={floorId || ''}
                onChange={e => setFloorId(Number(e.target.value))}
                disabled={loadingMeta || floors.length === 0}
              >
                {loadingMeta ? (
                  <option value="">Đang tải tầng/khu vực...</option>
                ) : floors.length === 0 ? (
                  <option value="">Không tải được tầng/khu vực</option>
                ) : (
                  floors.map(f => (
                    <option key={f.id} value={f.id}>
                      Tầng {f.floorNumber} — {f.zoneName}
                    </option>
                  ))
                )}
              </select>
            </label>

            {/* Giá cơ bản */}
            <label>
              Đơn giá theo đêm (VNĐ) *
              <input
                type="number"
                min="0"
                step="50000"
                required
                value={basePrice}
                onChange={e => setBasePrice(Number(e.target.value))}
                placeholder="800000"
              />
              <span style={{ fontSize: 11, color: '#64748b', marginTop: 4, display: 'block' }}>
                Định dạng: {Number(basePrice || 0).toLocaleString('vi-VN')} ₫ / đêm
              </span>
            </label>

            {/* Trạng thái ban đầu */}
            <label>
              Trạng thái ban đầu *
              <select
                value={status}
                onChange={e => setStatus(e.target.value)}
              >
                {statusOptions(ROOM_STATUS).map(o => (
                  <option key={o.value} value={o.value}>{o.label} ({o.value})</option>
                ))}
              </select>
            </label>

            {/* Link ảnh phòng hoặc tải file từ máy */}
            <label className="wide">
              Hình ảnh phòng (URL hoặc tải file)
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input
                  type="text"
                  value={imageUrl}
                  onChange={e => setImageUrl(e.target.value)}
                  placeholder="Dán link ảnh hoặc chọn file từ máy..."
                  style={{ flex: 1 }}
                />
                <label
                  style={{
                    padding: '8px 12px',
                    borderRadius: 8,
                    border: '1px solid #cbd5e1',
                    background: '#f8fafc',
                    fontSize: 12.5,
                    cursor: uploadingImg ? 'not-allowed' : 'pointer',
                    whiteSpace: 'nowrap',
                    margin: 0,
                  }}
                >
                  {uploadingImg ? 'Đang tải...' : 'Tải ảnh từ máy'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleUploadImage}
                    disabled={uploadingImg}
                    hidden
                  />
                </label>
              </div>
            </label>

            {/* Ảnh xem trước preview */}
            <div className="wide" style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: 8,
              padding: 12
            }}>
              <img
                src={previewImg}
                alt="Room Preview"
                style={{
                  width: 100,
                  height: 68,
                  borderRadius: 6,
                  objectFit: 'cover',
                  border: '1px solid #cbd5e1'
                }}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = defaultPreviewUrl;
                }}
              />
              <div style={{ fontSize: 12, color: '#475569' }}>
                <b style={{ display: 'block', color: '#1e293b', marginBottom: 2 }}>Xem trước hình ảnh hiển thị</b>
                {imageUrl ? 'Đang dùng hình ảnh tùy chỉnh theo link đã nhập.' : `Đang dùng hình ảnh mẫu theo loại phòng: ${currentTypeObj?.name || 'Standard'}.`}
              </div>
            </div>

            {/* Mô tả chi tiết */}
            <label className="wide">
              Mô tả chi tiết phòng
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Nhập thông tin view, tiện nghi nổi bật (ban công, bồn tắm nằm, minibar...)..."
              />
            </label>
          </div>

          <footer>
            <Button tone="secondary" onClick={close} type="button">Hủy</Button>
            <Button type="submit" disabled={submitting || loadingMeta || !!metaError || !roomTypeId || !floorId}>
              {submitting ? 'Đang lưu...' : 'Thêm phòng mới'}
            </Button>
          </footer>
        </form>
      </div>
    </div>
  );
}
