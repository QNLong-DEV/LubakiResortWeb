import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { RoomDTO, BookingDTO } from '../types';
import { Icon } from './Icon';
import { DEFAULT_ROOM_IMAGES, getRoomThumbnail } from '../screens/RoomsScreen';

function getMonday(d: Date): Date {
  const date = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(date.setDate(diff));
}

function formatDateISO(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDateShort(d: Date): string {
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}`;
}

const dayNames = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ Nhật'];

export function RoomCalendar({
  rooms,
  onSelectRoom,
  toast
}: {
  rooms: RoomDTO[];
  onSelectRoom: (roomId: number) => void;
  toast?: (msg: string) => void;
}) {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [bookings, setBookings] = useState<BookingDTO[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Tải danh sách đơn đặt phòng từ API
  const fetchBookings = () => {
    setLoading(true);
    axios.get('http://localhost:8080/api/manager/bookings')
      .then(res => {
        if (Array.isArray(res.data)) {
          setBookings(res.data);
        }
      })
      .catch(err => {
        console.error('Lỗi khi tải dữ liệu đặt phòng cho lịch:', err);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // Tính 7 ngày trong tuần từ Thứ 2 đến Chủ nhật
  const monday = getMonday(currentDate);
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });

  const handleShiftWeek = (weeks: number) => {
    const nextDate = new Date(currentDate);
    nextDate.setDate(currentDate.getDate() + weeks * 7);
    setCurrentDate(nextDate);
  };

  const handleGoToday = () => {
    setCurrentDate(new Date());
  };

  // Tìm đơn đặt phòng trùng ngày và phòng
  const findBookingForRoomDay = (room: RoomDTO, day: Date): BookingDTO | undefined => {
    const dateStr = formatDateISO(day);
    return bookings.find(b => {
      if (!b.roomNumber || b.roomNumber.toUpperCase() !== room.roomNumber.toUpperCase()) {
        return false;
      }
      const st = (b.status || '').toUpperCase();
      if (st === 'CANCELLED' || st === 'KHÁCH ĐÃ HỦY') {
        return false;
      }
      const inDate = b.checkInDate ? String(b.checkInDate).split('T')[0] : '';
      const outDate = b.checkOutDate ? String(b.checkOutDate).split('T')[0] : '';
      if (!inDate) return false;
      if (inDate === outDate) {
        return dateStr === inDate;
      }
      return dateStr >= inDate && dateStr < outDate;
    });
  };

  const todayStr = formatDateISO(new Date());

  return (
    <div className="card calendar-card" style={{ padding: 20 }}>
      {/* Thanh điều hướng tuần */}
      <div className="section-head" style={{ marginBottom: 18, flexWrap: 'wrap', gap: 12, alignItems: 'center', display: 'flex', justifyContent: 'space-between' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 18, color: '#1e293b' }}>Lịch khai thác & Đặt phòng</h3>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748b' }}>
            Theo dõi trạng thái phòng trống, khách đang ở và lịch bảo trì theo thời gian thực
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ display: 'inline-flex', background: '#f1f5f9', borderRadius: 8, padding: 2 }}>
            <button
              onClick={() => handleShiftWeek(-1)}
              style={{
                background: 'transparent',
                border: 'none',
                padding: '6px 12px',
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 600,
                color: '#334155',
                borderRadius: 6
              }}
              title="Xem tuần trước"
            >
              ‹ Tuần trước
            </button>
            <button
              onClick={handleGoToday}
              style={{
                background: '#ffffff',
                border: '1px solid #cbd5e1',
                padding: '6px 12px',
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 700,
                color: '#047857',
                borderRadius: 6,
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
              }}
              title="Về ngày hôm nay"
            >
              Hôm nay
            </button>
            <button
              onClick={() => handleShiftWeek(1)}
              style={{
                background: 'transparent',
                border: 'none',
                padding: '6px 12px',
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 600,
                color: '#334155',
                borderRadius: 6
              }}
              title="Xem tuần sau"
            >
              Tuần sau ›
            </button>
          </div>

          <div className="date-chip" style={{
            background: '#ecfdf5',
            border: '1px solid #a7f3d0',
            padding: '6px 14px',
            borderRadius: 20,
            fontSize: 12,
            fontWeight: 700,
            color: '#065f46',
            display: 'flex',
            alignItems: 'center',
            gap: 6
          }}>
            <span>📅</span>
            <span>
              {formatDateShort(weekDays[0])} – {formatDateShort(weekDays[6])} / {weekDays[0].getFullYear()}
            </span>
          </div>
        </div>
      </div>

      {/* Lưới lịch dạng Timeline */}
      <div style={{
        border: '1px solid #e2e8f0',
        borderRadius: 10,
        overflow: 'hidden',
        boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
        background: '#fff'
      }}>
        <div style={{ overflowX: 'auto' }}>
          <div style={{ minWidth: 960 }}>
            {/* Header: Cột Phòng + 7 ngày */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '230px repeat(7, 1fr)',
              background: '#f8fafc',
              borderBottom: '1px solid #e2e8f0'
            }}>
              <div style={{
                padding: '12px 16px',
                borderRight: '1px solid #e2e8f0',
                fontWeight: 700,
                fontSize: 12,
                color: '#475569',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <span>PHÒNG NGHỈ</span>
                <span style={{ fontSize: 11, background: '#e2e8f0', color: '#475569', padding: '1px 7px', borderRadius: 10 }}>
                  {rooms.length} phòng
                </span>
              </div>

              {weekDays.map((day, idx) => {
                const dayISO = formatDateISO(day);
                const isToday = dayISO === todayStr;
                return (
                  <div
                    key={idx}
                    style={{
                      padding: '10px 8px',
                      textAlign: 'center',
                      borderRight: idx < 6 ? '1px solid #e2e8f0' : 'none',
                      background: isToday ? '#ecfdf5' : 'transparent',
                      borderBottom: isToday ? '2px solid #059669' : 'none'
                    }}
                  >
                    <div style={{
                      fontSize: 11,
                      fontWeight: isToday ? 800 : 700,
                      color: isToday ? '#047857' : '#64748b',
                      textTransform: 'uppercase',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 4
                    }}>
                      {dayNames[idx]}
                      {isToday && (
                        <span style={{
                          background: '#10b981',
                          color: '#fff',
                          fontSize: 9,
                          fontWeight: 700,
                          padding: '0 4px',
                          borderRadius: 3
                        }}>
                          Nay
                        </span>
                      )}
                    </div>
                    <div style={{
                      fontSize: 14,
                      fontWeight: isToday ? 800 : 600,
                      color: isToday ? '#065f46' : '#1e293b',
                      marginTop: 2
                    }}>
                      {formatDateShort(day)}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Danh sách các phòng */}
            {rooms.length === 0 ? (
              <div style={{ padding: '48px 20px', textAlign: 'center', color: '#94a3b8' }}>
                <p style={{ margin: 0, fontSize: 14 }}>Không tìm thấy phòng nào phù hợp với bộ lọc hiện tại.</p>
              </div>
            ) : (
              rooms.map((room, roomIdx) => (
                <div
                  key={room.roomID}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '230px repeat(7, 1fr)',
                    borderBottom: roomIdx < rooms.length - 1 ? '1px solid #f1f5f9' : 'none',
                    minHeight: 52,
                    background: roomIdx % 2 === 0 ? '#ffffff' : '#fafaf9',
                    transition: 'background 0.15s ease'
                  }}
                >
                  {/* Cột 1: Thông tin phòng */}
                  <div
                    onClick={() => onSelectRoom(room.roomID)}
                    style={{
                      padding: '8px 14px',
                      borderRight: '1px solid #e2e8f0',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      cursor: 'pointer',
                      background: 'inherit'
                    }}
                    title="Bấm để xem chi tiết hoặc chỉnh sửa phòng này"
                  >
                    <img
                      src={getRoomThumbnail(room.imageUrl, room.roomTypeName)}
                      alt={room.roomNumber}
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 6,
                        objectFit: 'cover',
                        flexShrink: 0,
                        border: '1px solid #e2e8f0'
                      }}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = DEFAULT_ROOM_IMAGES.standard;
                      }}
                    />
                    <div style={{ minWidth: 0, overflow: 'hidden' }}>
                      <b style={{
                        display: 'block',
                        fontSize: 13,
                        color: '#0f172a',
                        textDecoration: 'underline',
                        textDecorationColor: 'transparent',
                        transition: 'text-decoration-color 0.2s'
                      }}>
                        Phòng {room.roomNumber}
                      </b>
                      <small style={{
                        color: '#64748b',
                        fontSize: 10,
                        display: 'block',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}>
                        {room.roomTypeName || 'Tiêu chuẩn'} · {room.zoneName || `Tầng ${room.floorNumber}`}
                      </small>
                    </div>
                  </div>

                  {/* 7 Cột cho 7 ngày */}
                  {weekDays.map((day, dayIdx) => {
                    const booking = findBookingForRoomDay(room, day);
                    const isToday = formatDateISO(day) === todayStr;

                    let cellContent = null;

                    if (booking) {
                      cellContent = (
                        <div
                          onClick={() => {
                            if (toast) {
                              toast(`Đơn #${booking.bookingID} - Khách: ${booking.nameOfCustomer} (${booking.status})`);
                            }
                          }}
                          style={{
                            background: '#dcfce7',
                            border: '1px solid #86efac',
                            color: '#14532d',
                            borderRadius: 6,
                            padding: '4px 6px',
                            margin: '3px 4px',
                            cursor: 'pointer',
                            overflow: 'hidden',
                            boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            height: 'calc(100% - 6px)'
                          }}
                          title={`Mã đơn: #${booking.bookingID}\nKhách hàng: ${booking.nameOfCustomer}\nSĐT: ${booking.phoneOfCustomer || 'N/A'}\nTrạng thái: ${booking.status}\nThời gian: ${booking.checkInDate} -> ${booking.checkOutDate}`}
                        >
                          <b style={{
                            fontSize: 10,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            display: 'block'
                          }}>
                            {booking.nameOfCustomer || 'Đã đặt'}
                          </b>
                          <small style={{
                            fontSize: 9,
                            opacity: 0.85,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}>
                            #{booking.bookingID} · {booking.status === 'CONFIRMED' ? 'Đã xác nhận' : (booking.status === 'CHECKED_IN' ? 'Đang ở' : booking.status)}
                          </small>
                        </div>
                      );
                    } else if (room.status === 'MAINTENANCE') {
                      cellContent = (
                        <div
                          style={{
                            background: '#fef3c7',
                            border: '1px solid #fde68a',
                            color: '#92400e',
                            borderRadius: 6,
                            margin: '3px 4px',
                            padding: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 10,
                            fontWeight: 600,
                            height: 'calc(100% - 6px)'
                          }}
                          title="Phòng đang bảo trì kỹ thuật"
                        >
                          🔧 Bảo trì
                        </div>
                      );
                    } else if (room.status === 'UNAVAILABLE') {
                      cellContent = (
                        <div
                          style={{
                            background: '#fee2e2',
                            border: '1px solid #fca5a5',
                            color: '#991b1b',
                            borderRadius: 6,
                            margin: '3px 4px',
                            padding: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 10,
                            fontWeight: 600,
                            height: 'calc(100% - 6px)'
                          }}
                          title="Phòng tạm ngưng hoạt động"
                        >
                          ⛔ Tạm ngưng
                        </div>
                      );
                    } else {
                      cellContent = (
                        <div
                          style={{
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#94a3b8',
                            fontSize: 10,
                            fontWeight: 500
                          }}
                          title={`Phòng trống - Sẵn sàng đón khách (${Number(room.basePrice || 0).toLocaleString('vi-VN')} ₫/đêm)`}
                        >
                          <span style={{ opacity: 0.35 }}>—</span>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={dayIdx}
                        style={{
                          borderRight: dayIdx < 6 ? '1px solid #e2e8f0' : 'none',
                          background: isToday ? (booking ? 'transparent' : '#f0fdf4') : 'transparent',
                          display: 'flex',
                          alignItems: 'stretch',
                          justifyContent: 'stretch',
                          padding: 2
                        }}
                      >
                        {cellContent}
                      </div>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Chú thích trạng thái (Legend) */}
      <div style={{
        marginTop: 16,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 12,
        padding: '12px 16px',
        background: '#f8fafc',
        border: '1px solid #e2e8f0',
        borderRadius: 8,
        fontSize: 12,
        color: '#475569'
      }}>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
          <b style={{ color: '#1e293b' }}>Chú thích:</b>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 12, height: 12, borderRadius: 3, background: '#dcfce7', border: '1px solid #86efac' }} />
            <span>Khách đặt / Đang lưu trú</span>
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 12, height: 12, borderRadius: 3, background: '#ffffff', border: '1px solid #cbd5e1' }} />
            <span>Phòng trống sẵn sàng</span>
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 12, height: 12, borderRadius: 3, background: '#fef3c7', border: '1px solid #fde68a' }} />
            <span>Đang bảo trì</span>
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 12, height: 12, borderRadius: 3, background: '#fee2e2', border: '1px solid #fca5a5' }} />
            <span>Tạm ngưng</span>
          </span>
        </div>

        <div style={{ color: '#64748b' }}>
          Đang hiển thị <b>{rooms.length}</b> phòng · <b>{bookings.length}</b> đơn đặt phòng
        </div>
      </div>
    </div>
  );
}
