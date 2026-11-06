import { useEffect, useState } from 'react';
import { Icon } from '../components/Icon';
import { Button, Badge, Search, ListPage, Pagination } from '../components/UI';
import { RoomDTO } from '../types';
import { RoomDrawer } from '../components/RoomDrawer';
import { CreateRoomModal } from '../components/CreateRoomModal';
import { RoomCalendar } from '../components/RoomCalendar';
import axios from 'axios';

export const DEFAULT_ROOM_IMAGES: Record<string, string> = {
  standard: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=300&q=80',
  deluxe: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=300&q=80',
  suite: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=300&q=80',
  family: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=300&q=80',
  villa: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=300&q=80',
};

export function getRoomThumbnail(imageUrl?: string | null, roomTypeName?: string) {
  if (imageUrl && !imageUrl.includes('example.com')) {
    return imageUrl;
  }
  const key = (roomTypeName || '').toLowerCase().trim();
  for (const [type, url] of Object.entries(DEFAULT_ROOM_IMAGES)) {
    if (key.includes(type)) return url;
  }
  return DEFAULT_ROOM_IMAGES.standard;
}

export function RoomsScreen({ 
  openForm,
  toast 
}: { 
  openForm: (type: string) => void;
  toast?: (msg: string) => void;
}) {
  const [view, setView] = useState<'table' | 'calendar'>('table');  
  const [rooms, setRooms] = useState<RoomDTO[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);

  // Bộ lọc
  const [searchQuery, setSearchQuery] = useState<string>('');      
  const [typeFilter, setTypeFilter] = useState<string>('ALL');      
  const [statusFilter, setStatusFilter] = useState<string>('ALL'); 
  const [priceFilter, setPriceFilter] = useState<string>('ALL');
  
  // Phân trang
  const [page, setPage] = useState<number>(1);
  const pageSize = 5;

  const showToast = toast || ((msg: string) => alert(msg));
  
  const fetchRooms = () => {
    setLoading(true);
    axios.get('http://localhost:8080/api/manager/rooms')
      .then(res => {
        setRooms(Array.isArray(res.data) ? res.data : []);
      })
      .catch(err => {
        console.error("Lỗi lấy danh sách phòng:", err);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  // Hàm tiện ích: Bỏ dấu tiếng Việt để người dùng gõ "vuon" vẫn tìm ra "vườn"
  const removeAccents = (str: string) => {
    if (!str) return '';
    return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase().trim();
  };

  // TÍNH TOÁN filteredRooms:
  const filteredRooms = rooms.filter(r => {
    if (searchQuery.trim() !== '') {
      const fullText = `${r.roomNumber || ''} ${r.roomName || ''} ${r.roomTypeName || ''} ${r.zoneName || ''}`;
      if (!removeAccents(fullText).includes(removeAccents(searchQuery))) {
        return false;
      }
    }

    if (typeFilter !== 'ALL') {
      if (r.roomTypeName?.toLowerCase() !== typeFilter.toLowerCase()) {
        return false;
      }
    }

    if (statusFilter !== 'ALL') {
      if (r.status?.toUpperCase() !== statusFilter.toUpperCase()) {
        return false;
      }
    }

    if (priceFilter !== 'ALL') {
      const price = Number(r.basePrice || 0);
      if (priceFilter === 'UNDER_1M' && price >= 1000000) return false;
      if (priceFilter === '1M_3M' && (price < 1000000 || price > 3000000)) return false;
      if (priceFilter === 'OVER_3M' && price <= 3000000) return false;
    }

    return true;
  });

  // Cắt trang (Pagination): Chỉ lấy 5 phòng của trang hiện tại để vẽ lên bảng
  const paginatedRooms = filteredRooms.slice((page - 1) * pageSize, page * pageSize);

  return (
    <>
      <ListPage 
        title="Quản lý phòng" 
        subtitle="Quản lý thông tin, giá và lịch khai thác phòng" 
        action="Thêm phòng mới" 
        onAction={() => setIsCreateOpen(true)}
      >
        <div className="overview-strip">
          <div><b>{rooms.length}</b><span>Tổng số phòng</span></div>
          <div><b>{rooms.filter(r => r.status === 'AVAILABLE').length}</b><span>Còn trống hôm nay</span></div>
          <div><b>{rooms.filter(r => r.status === 'BOOKED').length}</b><span>Đang có khách</span></div>
          <div><b>{rooms.filter(r => r.status === 'MAINTENANCE' || r.status === 'UNAVAILABLE').length}</b><span>Bảo trì / Tạm ngưng</span></div>
        </div>

        <div className="filters">
          {/* Ô tìm kiếm */}
          <Search 
            value={searchQuery} 
            onChange={(val) => { setSearchQuery(val); setPage(1); }} 
            placeholder="Tìm mã hoặc số phòng..."
          />

          {/* Dropdown loại phòng */}
          <select 
            value={typeFilter} 
            onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
            style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, background: '#fff' }}
          >
            <option value="ALL">Tất cả loại phòng</option>
            <option value="Standard">Standard</option>
            <option value="Deluxe">Deluxe</option>
            <option value="Suite">Suite</option>
            <option value="Family">Family</option>
            <option value="Villa">Villa hồ bơi</option>
          </select>

          {/* Dropdown trạng thái */}
          <select 
            value={statusFilter} 
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, background: '#fff' }}
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="AVAILABLE">Sẵn sàng (AVAILABLE)</option>
            <option value="BOOKED">Đang có khách (BOOKED)</option>
            <option value="MAINTENANCE">Bảo trì (MAINTENANCE)</option>
            <option value="UNAVAILABLE">Tạm ngưng (UNAVAILABLE)</option>
          </select>

          {/* Dropdown khoảng giá */}
          <select 
            value={priceFilter} 
            onChange={(e) => { setPriceFilter(e.target.value); setPage(1); }}
            style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, background: '#fff' }}
          >
            <option value="ALL">Mọi khoảng giá</option>
            <option value="UNDER_1M">Dưới 1.000.000 ₫</option>
            <option value="1M_3M">1.000.000 ₫ – 3.000.000 ₫</option>
            <option value="OVER_3M">Trên 3.000.000 ₫</option>
          </select>

          <div className="view-toggle">
            <button 
              className={view === 'table' ? 'on' : ''} 
              onClick={() => setView('table')}
              title="Dạng bảng"
            >
              <Icon name="menu"/>
            </button>
            <button 
              className={view === 'calendar' ? 'on' : ''} 
              onClick={() => setView('calendar')}
              title="Dạng lịch"
            >
              <Icon name="calendar"/>
            </button>
          </div>
        </div>

        {view === 'table' ? (
          <div className="card table-card">
            <table>
              <thead>
                <tr>
                  <th>Mã phòng</th>
                  <th>Phòng</th>
                  <th>Loại phòng</th>
                  <th>Giá / đêm</th>
                  <th>Sức chứa</th>
                  <th>Trạng thái hoạt động</th>
                  <th/>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: 28, color: '#888' }}>
                      Đang tải danh sách phòng...
                    </td>
                  </tr>
                ) : paginatedRooms.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: 28, color: '#888' }}>
                      Không tìm thấy phòng nào phù hợp với bộ lọc.
                    </td>
                  </tr>
                ) : (
                  paginatedRooms.map(r => (
                    <tr 
                      key={r.roomID} 
                      onClick={() => setSelectedRoomId(r.roomID)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td><b style={{ color: '#4f46e5' }}>#{r.roomID}</b></td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div style={{
                            width: 44,
                            height: 44,
                            borderRadius: 8,
                            overflow: 'hidden',
                            flexShrink: 0,
                            background: '#f1f5f9',
                            border: '1px solid #e2e8f0',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                            <img 
                              src={getRoomThumbnail(r.imageUrl, r.roomTypeName)} 
                              alt={`Phòng ${r.roomNumber}`}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = getRoomThumbnail(null, r.roomTypeName);
                              }}
                            />
                          </div>
                          <div>
                            <b>Phòng {r.roomNumber}</b>
                            <small style={{ display: 'block', color: '#64748b' }}>{r.roomName || 'Tiêu chuẩn'}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <b>{r.roomTypeName}</b>
                        <small style={{ display: 'block', color: '#64748b' }}>{r.zoneName} · Tầng {r.floorNumber}</small>
                      </td>
                      <td><b style={{ color: '#0d9488' }}>{Number(r.basePrice).toLocaleString('vi-VN')} ₫</b></td>
                      <td>{r.maxCapacity} khách</td>
                      <td>
                        <Badge tone={r.status === 'AVAILABLE' ? 'success' : (r.status === 'BOOKED' ? 'primary' : (r.status === 'MAINTENANCE' ? 'warning' : 'danger'))}>
                          {r.status === 'AVAILABLE' ? 'Sẵn sàng' : (r.status === 'BOOKED' ? 'Đang có khách' : (r.status === 'MAINTENANCE' ? 'Bảo trì' : r.status))}
                        </Badge>
                      </td>
                      <td>
                        <Button 
                          tone="ghost" 
                          onClick={() => setSelectedRoomId(r.roomID)}
                        >
                          Xem chi tiết
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            <Pagination
              current={page}
              total={filteredRooms.length}
              pageSize={pageSize}
              onChange={(newPage) => setPage(newPage)}
            />
          </div>
        ) : (
          <RoomCalendar
            rooms={filteredRooms}
            onSelectRoom={(roomId) => setSelectedRoomId(roomId)}
            toast={showToast}
          />
        )}
      </ListPage>

      {/* DRAWER XEM CHI TIẾT & CHỈNH SỬA PHÒNG */}
      {selectedRoomId && (
        <RoomDrawer
          roomId={selectedRoomId}
          close={() => setSelectedRoomId(null)}
          onSuccess={() => fetchRooms()}
          toast={showToast}
        />
      )}

      {/* MODAL THÊM PHÒNG MỚI */}
      {isCreateOpen && (
        <CreateRoomModal
          close={() => setIsCreateOpen(false)}
          onSuccess={() => fetchRooms()}
          toast={showToast}
        />
      )}
    </>
  );
}
