import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from './UI';
import { DEFAULT_ROOM_IMAGES } from '../screens/RoomsScreen';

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

const DEFAULT_ROOM_TYPES: RoomTypeOption[] = [
  { id: 1, name: 'Standard', maxCapacity: 2, basePrice: 800000 },
  { id: 2, name: 'Deluxe', maxCapacity: 2, basePrice: 1500000 },
  { id: 3, name: 'Family', maxCapacity: 4, basePrice: 2500000 },
  { id: 4, name: 'Suite', maxCapacity: 3, basePrice: 3200000 },
  { id: 5, name: 'Villa', maxCapacity: 6, basePrice: 5000000 },
];

const DEFAULT_FLOORS: FloorOption[] = [
  { id: 1, floorNumber: 1, zoneName: 'Khu Vườn' },
  { id: 2, floorNumber: 2, zoneName: 'Khu Vườn' },
  { id: 3, floorNumber: 1, zoneName: 'Khu Biển' },
  { id: 4, floorNumber: 2, zoneName: 'Khu Biển' },
  { id: 5, floorNumber: 1, zoneName: 'Khu Gia Đình' },
  { id: 6, floorNumber: 2, zoneName: 'Khu Gia Đình' },
];

export function CreateRoomModal({
  close,
  onSuccess,
  toast
}: {
  close: () => void;
  onSuccess: () => void;
  toast: (msg: string) => void;
}) {
  const [roomTypes, setRoomTypes] = useState<RoomTypeOption[]>(DEFAULT_ROOM_TYPES);
  const [floors, setFloors] = useState<FloorOption[]>(DEFAULT_FLOORS);

  // Form states
  const [roomNumber, setRoomNumber] = useState('');
  const [roomName, setRoomName] = useState('');
  const [roomTypeId, setRoomTypeId] = useState<number>(1);
  const [floorId, setFloorId] = useState<number>(1);
  const [basePrice, setBasePrice] = useState<number>(800000);
  const [status, setStatus] = useState<string>('AVAILABLE');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Tải danh mục loại phòng và tầng/khu vực từ backend
  useEffect(() => {
    axios.get('http://localhost:8080/api/manager/rooms/room-types')
      .then(res => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          const mapped = res.data.map((item: any) => ({
            id: Number(item.id ?? item.roomTypeID),
            name: String(item.name ?? item.typeName),
            maxCapacity: item.maxCapacity ? Number(item.maxCapacity) : undefined,
            basePrice: item.basePrice ? Number(item.basePrice) : undefined,
          }));
          setRoomTypes(mapped);
          if (mapped.length > 0) {
            setRoomTypeId(mapped[0].id);
            if (mapped[0].basePrice) setBasePrice(mapped[0].basePrice);
          }
        }
      })
      .catch(err => {
        console.warn('Không tải được danh mục room-types từ server, dùng danh mục mặc định.', err);
      });

    axios.get('http://localhost:8080/api/manager/rooms/floors')
      .then(res => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          const mapped = res.data.map((item: any) => ({
            id: Number(item.id ?? item.floorID),
            floorNumber: Number(item.floorNumber),
            zoneName: String(item.zoneName || 'Khu nghỉ dưỡng'),
          }));
          setFloors(mapped);
          if (mapped.length > 0) {
            setFloorId(mapped[0].id);
          }
        }
      })
      .catch(err => {
        console.warn('Không tải được danh mục floors từ server, dùng danh mục mặc định.', err);
      });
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
  const previewImg = (imageUrl && imageUrl.trim()) ? imageUrl.trim() : defaultPreviewUrl;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!roomNumber.trim()) {
      setErrorMessage('Vui lòng nhập mã số phòng (VD: A301, B203)');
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

    axios.post('http://localhost:8080/api/manager/rooms', payload)
      .then(() => {
        toast(`Đã thêm phòng ${roomNumber.trim().toUpperCase()} thành công!`);
        onSuccess();
        close();
      })
      .catch((err: any) => {
        console.error('Lỗi khi thêm phòng mới:', err);
        const serverMsg = err?.response?.data?.message || err?.response?.data || '';
        if (typeof serverMsg === 'string' && (serverMsg.includes('Duplicate') || serverMsg.includes('UQ_Rooms_roomNumber'))) {
          setErrorMessage(`Mã phòng "${roomNumber.trim().toUpperCase()}" đã tồn tại. Vui lòng chọn mã số khác!`);
        } else {
          setErrorMessage('Không thể lưu phòng mới. Vui lòng kiểm tra lại thông tin!');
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
          {errorMessage && (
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
              <span>{errorMessage}</span>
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
                value={roomTypeId}
                onChange={e => handleRoomTypeChange(Number(e.target.value))}
              >
                {roomTypes.map(rt => (
                  <option key={rt.id} value={rt.id}>
                    {rt.name} {rt.maxCapacity ? `(Tối đa ${rt.maxCapacity} khách)` : ''}
                  </option>
                ))}
              </select>
            </label>

            {/* Tầng & Khu vực */}
            <label>
              Vị trí tầng & Khu vực *
              <select
                value={floorId}
                onChange={e => setFloorId(Number(e.target.value))}
              >
                {floors.map(f => (
                  <option key={f.id} value={f.id}>
                    Tầng {f.floorNumber} — {f.zoneName}
                  </option>
                ))}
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
                <option value="AVAILABLE">Sẵn sàng đón khách (AVAILABLE)</option>
                <option value="MAINTENANCE">Đang bảo trì (MAINTENANCE)</option>
                <option value="UNAVAILABLE">Tạm ngưng hoạt động (UNAVAILABLE)</option>
                <option value="BOOKED">Đang có khách (BOOKED)</option>
              </select>
            </label>

            {/* Link ảnh phòng */}
            <label className="wide">
              Hình ảnh phòng (URL)
              <input
                type="url"
                value={imageUrl}
                onChange={e => setImageUrl(e.target.value)}
                placeholder="Dán liên kết ảnh (để trống sẽ sử dụng ảnh mặc định của resort)"
              />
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
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Đang lưu...' : 'Thêm phòng mới'}
            </Button>
          </footer>
        </form>
      </div>
    </div>
  );
}
