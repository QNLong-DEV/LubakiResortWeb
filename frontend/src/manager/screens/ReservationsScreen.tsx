import { useState, useEffect } from 'react';
import { Icon } from '../components/Icon';
import { Search, Badge, ListPage, Pagination, Button } from '../components/UI';
import { BookingDTO } from '../types';
import { CreateBookingModal } from '../components/CreateBookingModal';
import axios from 'axios';

function getStatusTone(status: string) {
  switch (status?.toUpperCase()) {
    case 'CONFIRMED':
    case 'ĐÃ THANH TOÁN':
    case 'PAID':
    case 'CHECKED_IN':
    case 'ĐÃ NHẬN PHÒNG':
      return 'success';
    case 'PENDING':
    case 'CHỜ THANH TOÁN':
      return 'warning';
    case 'CANCELLED':
    case 'HỦY':
    case 'KHÁCH ĐÃ HỦY':
      return 'danger';
    case 'CHECKED_OUT':
    case 'ĐÃ TRẢ PHÒNG':
      return 'neutral';
    default:
      return 'neutral';
  }
}

export function ReservationTable({
  data,
  compact = false,
  onOpen
}: {
  data: BookingDTO[] | any[];
  compact?: boolean;
  onOpen: (r: any) => void;
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th style={{ width: 80 }}>Mã ID</th>
            <th>Khách hàng</th>
            <th>Phòng</th>
            {!compact && <th>Số lượng</th>}
            <th>Nhận — Trả phòng</th>
            <th>Tổng tiền</th>
            <th>Trạng thái</th>
            <th/>
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={compact ? 6 : 8} style={{ textAlign: 'center', padding: '28px', color: '#888' }}>
                Không tìm thấy đơn đặt phòng nào phù hợp với bộ lọc.
              </td>
            </tr>
          ) : (
            data.map((r, index) => {
              const bookingId = r.bookingID ?? r.id ?? index + 1;
              const customerName = r.nameOfCustomer || r.name || 'Khách vãng lai';
              const customerContact = r.phoneOfCustomer || r.emailOfCustomer || r.customer || '—';
              const roomNumber = r.roomNumber || r.room || 'Phòng';
              const roomType = r.roomTypeName || r.type || 'Tiêu chuẩn';
              const peopleDisplay = `${r.amountOfPeople ?? 2} khách · ${r.amountOfRoom ?? 1} phòng`;
              const checkIn = r.checkInDate || r.in || '—';
              const checkOut = r.checkOutDate || r.out || '—';
              const totalDisplay = r.totalOfBooking != null 
                ? `${Number(r.totalOfBooking).toLocaleString('vi-VN')} đ` 
                : (r.total || '0 đ');
              const statusDisplay = r.status || 'Chờ thanh toán';

              return (
                <tr key={bookingId} onClick={() => onOpen(r)} style={{ cursor: 'pointer' }}>
                  <td>
                    <b style={{ color: '#4f46e5' }}>#{bookingId}</b>
                  </td>
                  <td>
                    <b>{customerName}</b>
                    <small>{customerContact}</small>
                  </td>
                  <td>
                    <b>{roomNumber}</b>
                    <small style={{ color: '#64748b' }}>{roomType}</small>
                  </td>
                  {!compact && (
                    <td>
                      <span style={{ fontSize: 13, color: '#334155' }}>{peopleDisplay}</span>
                    </td>
                  )}
                  <td>
                    <b>{checkIn}</b>
                    <small>đến {checkOut}</small>
                  </td>
                  <td>
                    <b style={{ color: '#16382d' }}>{totalDisplay}</b>
                  </td>
                  <td>
                    <Badge tone={getStatusTone(statusDisplay)}>{statusDisplay}</Badge>
                  </td>
                  <td>
                    <button 
                      className="icon-btn" 
                      type="button"
                      title="Xem chi tiết đơn"
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        onOpen(r); 
                      }}
                    >
                      <Icon name="eye" size={17}/>
                    </button>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

export function ReservationsScreen({ 
  open 
}: { 
  open: (r: BookingDTO | { new: boolean }) => void 
}) {
  const [bookings, setBookings] = useState<BookingDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 5;
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  // Bộ lọc
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [roomTypeFilter, setRoomTypeFilter] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [priceRange, setPriceRange] = useState('ALL');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const fetchBookings = () => {
    setLoading(true);
    axios.get('http://localhost:8080/api/manager/bookings')
      .then(res => {
        setBookings(Array.isArray(res.data) ? res.data : []);
      })
      .catch(err => {
        console.error("Lỗi kết nối API danh sách đặt phòng:", err);
        setBookings([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const removeAccents = (str: string) => {
    if (!str) return '';
    return str
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'd')
      .toLowerCase()
      .trim();
  };

  const handleResetFilters = () => {
    setQuery('');
    setStatusFilter('ALL');
    setRoomTypeFilter('ALL');
    setDateFrom('');
    setDateTo('');
    setPriceRange('ALL');
    setPage(1);
  };

  // Đếm số lượng bộ lọc nâng cao đang áp dụng
  const activeFiltersCount = [
    statusFilter !== 'ALL',
    roomTypeFilter !== 'ALL',
    Boolean(dateFrom),
    Boolean(dateTo),
    priceRange !== 'ALL'
  ].filter(Boolean).length;

  const shown = bookings.filter(b => {
    // 1. Lọc theo trạng thái
    if (statusFilter !== 'ALL' && b.status?.toUpperCase() !== statusFilter.toUpperCase()) {
      return false;
    }

    // 2. Lọc theo loại phòng
    if (roomTypeFilter !== 'ALL') {
      const type = (b.roomTypeName || '').toLowerCase();
      if (!type.includes(roomTypeFilter.toLowerCase())) {
        return false;
      }
    }

    // 3. Lọc theo ngày check-in từ ngày
    if (dateFrom && b.checkInDate && b.checkInDate < dateFrom) {
      return false;
    }

    // 4. Lọc theo ngày check-out đến ngày
    if (dateTo && b.checkOutDate && b.checkOutDate > dateTo) {
      return false;
    }

    // 5. Lọc theo khoảng giá
    if (priceRange !== 'ALL') {
      const total = Number(b.totalOfBooking || 0);
      if (priceRange === 'UNDER_3M' && total >= 3000000) return false;
      if (priceRange === '3M_8M' && (total < 3000000 || total > 8000000)) return false;
      if (priceRange === 'OVER_8M' && total <= 8000000) return false;
    }

    // 6. Lọc từ khóa tìm kiếm
    const searchText = `${b.bookingID || ''} ${b.nameOfCustomer || ''} ${b.phoneOfCustomer || ''} ${b.emailOfCustomer || ''} ${b.roomNumber || ''}`;
    return removeAccents(searchText).includes(removeAccents(query));
  });

  const paginated = shown.slice((page - 1) * pageSize, page * pageSize);

  return (
    <>
      <ListPage 
        title="Quản lý đặt phòng" 
        subtitle="Theo dõi, tra cứu và xử lý toàn bộ yêu cầu lưu trú của resort" 
        action="Tạo đặt phòng" 
        onAction={() => setIsCreateOpen(true)}
      >
        {/* Dòng 1: Tìm kiếm + Bộ lọc nhanh */}
        <div className="filters" style={{ flexWrap: 'wrap', gap: 10 }}>
          <Search 
            value={query} 
            onChange={(v) => { setQuery(v); setPage(1); }} 
            placeholder="Tìm theo Mã ID (#12), tên khách, SĐT, số phòng..."
          />

          {/* Lọc loại phòng */}
          <select 
            value={roomTypeFilter} 
            onChange={(e) => { setRoomTypeFilter(e.target.value); setPage(1); }}
            style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, background: '#fff' }}
          >
            <option value="ALL">Tất cả loại phòng</option>
            <option value="Standard">Standard</option>
            <option value="Deluxe">Deluxe</option>
            <option value="Suite">Suite</option>
            <option value="Family">Family</option>
            <option value="Villa">Villa hồ bơi</option>
          </select>

          {/* Lọc trạng thái */}
          <select 
            value={statusFilter} 
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, background: '#fff' }}
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="PENDING">Chờ thanh toán (PENDING)</option>
            <option value="CONFIRMED">Đã xác nhận (CONFIRMED)</option>
            <option value="CHECKED_IN">Đang lưu trú (CHECKED_IN)</option>
            <option value="CHECKED_OUT">Đã hoàn tất (CHECKED_OUT)</option>
            <option value="CANCELLED">Đã hủy (CANCELLED)</option>
          </select>

          {/* Nút bật/tắt Bộ lọc nâng cao */}
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 14px',
              borderRadius: 8,
              border: activeFiltersCount > 0 ? '1px solid #c5a46d' : '1px solid #cbd5e1',
              background: showAdvanced ? '#16382d' : (activeFiltersCount > 0 ? '#fdf8ee' : '#fff'),
              color: showAdvanced ? '#c5a46d' : (activeFiltersCount > 0 ? '#b45309' : '#334155'),
              fontWeight: 600,
              fontSize: 13,
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            <Icon name="sliders" size={15}/>
            <span>Lọc nâng cao</span>
            {activeFiltersCount > 0 && (
              <span style={{
                background: '#c5a46d',
                color: '#fff',
                borderRadius: '50%',
                width: 18,
                height: 18,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 11
              }}>
                {activeFiltersCount}
              </span>
            )}
          </button>

          {activeFiltersCount > 0 && (
            <button
              type="button"
              onClick={handleResetFilters}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#dc2626',
                fontSize: 13,
                cursor: 'pointer',
                textDecoration: 'underline',
                padding: '4px 8px'
              }}
            >
              Xóa bộ lọc
            </button>
          )}
        </div>

        {/* Khung Bộ lọc nâng cao (Collapsible Panel) */}
        {showAdvanced && (
          <div style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: 10,
            padding: '16px 20px',
            marginBottom: 16,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 16,
            alignItems: 'flex-end'
          }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}>
                Từ ngày nhận phòng:
              </label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
                style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13 }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}>
                Đến ngày trả phòng:
              </label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
                style={{ width: '100%', padding: '7px 10px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13 }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6 }}>
                Khoảng tổng tiền:
              </label>
              <select
                value={priceRange}
                onChange={(e) => { setPriceRange(e.target.value); setPage(1); }}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13, background: '#fff' }}
              >
                <option value="ALL">Mọi mức giá</option>
                <option value="UNDER_3M">Dưới 3.000.000 ₫</option>
                <option value="3M_8M">Từ 3.000.000 ₫ – 8.000.000 ₫</option>
                <option value="OVER_8M">Trên 8.000.000 ₫</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                onClick={handleResetFilters}
                style={{
                  padding: '8px 14px',
                  borderRadius: 6,
                  border: '1px solid #cbd5e1',
                  background: '#fff',
                  color: '#475569',
                  fontSize: 13,
                  cursor: 'pointer'
                }}
              >
                Đặt lại
              </button>
            </div>
          </div>
        )}

        {/* Thẻ danh sách đặt phòng */}
        <div className="card table-card">
          <div className="table-title">
            <b>{shown.length} đặt phòng</b>
            <span>
              {activeFiltersCount > 0 
                ? `Đang lọc (${shown.length} / ${bookings.length} đơn) · Dữ liệu thời gian thực`
                : (loading ? 'Đang đồng bộ dữ liệu...' : 'Dữ liệu thời gian thực từ máy chủ')}
            </span>
          </div>

          {loading ? (
            <div style={{ padding: '32px', textAlign: 'center', color: '#666' }}>
              Đang tải dữ liệu...
            </div>
          ) : (
            <ReservationTable data={paginated} onOpen={open}/>
          )}

          <Pagination
            current={page}
            total={shown.length}
            pageSize={pageSize}
            onChange={(p) => setPage(p)}
          />
        </div>
      </ListPage>

      {isCreateOpen && (
        <CreateBookingModal
          close={() => setIsCreateOpen(false)}
          onSuccess={() => fetchBookings()}
          toast={(msg) => alert(msg)}
        />
      )}
    </>
  );
}
