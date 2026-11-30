import { useEffect, useState } from 'react';
import axios from 'axios';
import { Icon } from '../components/Icon';
import { Badge } from '../components/UI';
import { ReservationTable } from './ReservationsScreen';
import { ACTIVITY_LOG_STATUS, statusMeta } from '../statuses';
import { BookingDTO, DashBoardDTO2 } from '../types';

interface DashboardScreenProps {
  openReservation: (r: BookingDTO) => void;
  managerName?: string;
}

function formatMoney(value?: number | null) {
  if (value == null) return '0 ₫';
  return `${new Intl.NumberFormat('vi-VN').format(value)} ₫`;
}

function formatDateTime(value?: string) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
  });
}

function calcPercent(part = 0, total = 0) {
  if (!total) return 0;
  return Math.round((part / total) * 100);
}

export function DashboardScreen({ openReservation, managerName }: DashboardScreenProps) {
  const [data, setData] = useState<DashBoardDTO2 | null>(null);
  const [month, setMonth] = useState<number>(new Date().getMonth() + 1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Gọi API lấy toàn bộ dữ liệu DashBoardDTO2 theo tháng
  useEffect(() => {
    setLoading(true);
    setError('');

    axios
      .get<DashBoardDTO2>(`http://localhost:8080/api/manager/dashboard/month?month=${month}&year=${new Date().getFullYear()}`)
      .then((res) => {
        setData(res.data);
      })
      .catch((err) => {
        console.error('Lỗi tải dashboard:', err);
        setError('Không thể tải dữ liệu tổng quan từ máy chủ.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [month]);

  // Tách 4 phần dữ liệu từ DashBoardDTO2 cho dễ đọc
  const dashBoard = data?.dashBoardDTO;
  const activityLogs = data?.a ?? [];
  const statics = data?.staticsDTO;
  const bookings = data?.bookingDTOS ?? data?.bookingDTO ?? [];

  const totalRoom = dashBoard?.totalRoom ?? 0;
  const availableRoom = dashBoard?.availableRoom ?? 0;
  const bookedRoom = dashBoard?.bookedRoom ?? 0;
  const unavailableRoom = dashBoard?.unavailableRoom ?? 0;

  const bookedPct = calcPercent(bookedRoom, totalRoom);
  const availablePct = calcPercent(availableRoom, totalRoom);

  const kpis = [
    {
      label: 'Tổng số phòng',
      value: totalRoom,
      note: 'Tổng quy mô phòng của resort',
      icon: 'bed',
    },
    {
      label: 'Phòng còn trống',
      value: availableRoom,
      note: `${availablePct}% tổng số phòng`,
      icon: 'grid',
    },
    {
      label: 'Phòng đang sử dụng',
      value: bookedRoom,
      note: `${bookedPct}% công suất đang dùng`,
      icon: 'users',
    },
    {
      label: 'Phòng tạm ngưng',
      value: unavailableRoom,
      note: `${calcPercent(unavailableRoom, totalRoom)}% đang bảo trì / khóa`,
      icon: 'clock',
    },
  ];

  // Màu vòng tròn donut khớp theo tỷ lệ phòng thực tế
  const donutStyle = totalRoom > 0
    ? {
        background: `conic-gradient(
          var(--green) 0 ${bookedPct}%,
          var(--gold) ${bookedPct}% ${bookedPct + availablePct}%,
          #dce1dd ${bookedPct + availablePct}% 100%
        )`,
      }
    : { background: '#dce1dd' };

  return (
    <div className="stack">
      {/* Tiêu đề + chọn tháng */}
      <div className="welcome">
        <div>
          <p className="eyebrow">TỔNG QUAN VẬN HÀNH</p>
          <h2>Chào buổi sáng, {managerName || 'Quốc Anh'}</h2>
          <p>
            {loading
              ? 'Đang tải dữ liệu dashboard...'
              : `Số liệu tổng hợp cho tháng ${month} của Lubaki Resort.`}
          </p>
        </div>

        <select
          aria-label="Chọn tháng"
          value={month}
          onChange={(e) => setMonth(Number(e.target.value))}
        >
          {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
            <option key={m} value={m}>
              Tháng {m}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="notice" style={{ color: '#b91c1c', background: '#fef2f2', borderColor: '#fecaca' }}>
          <Icon name="bell" />
          <div>
            <b>Lỗi kết nối</b>
            <p>{error}</p>
          </div>
        </div>
      )}

      {/* 1. Thống kê phòng từ dashBoardDTO */}
      <div className="kpis">
        {kpis.map((item, i) => (
          <div className="kpi" key={item.label}>
            <span className={`kpi-icon c${i}`}>
              <Icon name={item.icon} />
            </span>
            <div>
              <p>{item.label}</p>
              <b>{item.value}</b>
              <small>{item.note}</small>
            </div>
          </div>
        ))}
      </div>

      {/* 2. Doanh thu (staticsDTO + dashBoardDTO.doanhThu) & Tình trạng phòng */}
      <div className="main-grid">
        <section className="card revenue">
          <div className="section-head">
            <div>
              <h3>Doanh thu & Thống kê</h3>
              <p>Tổng hợp từ hóa đơn đã thanh toán</p>
            </div>
            <span className="date-chip">Tháng {month}: {formatMoney(dashBoard?.doanhThu)}</span>
          </div>

          <div className="chart-summary">
            <div>
              <small>Tổng doanh thu (toàn hệ thống)</small>
              <strong>{formatMoney(statics?.totalDoanhThu ?? dashBoard?.doanhThu)}</strong>
              <span className="positive">Doanh thu tháng {month}: {formatMoney(dashBoard?.doanhThu)}</span>
            </div>
            <div className="legend">
              <i /> Lưu trú: <b>{formatMoney(statics?.doanhThuBooking)}</b>
              <i className="gold" /> Phụ thu: <b>{formatMoney(statics?.doanhThuPhuThu)}</b>
              <i className="gray" /> Phí phạt: <b>{formatMoney(statics?.doanhThuPhiPhat)}</b>
            </div>
          </div>

          <div className="chart">
            <div className="y-labels">
              <span>40tr</span>
              <span>30tr</span>
              <span>20tr</span>
              <span>10tr</span>
              <span>0</span>
            </div>
            <svg viewBox="0 0 700 190" preserveAspectRatio="none">
              <defs>
                <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#214E3D" stopOpacity=".18" />
                  <stop offset="1" stopColor="#214E3D" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                className="area"
                d="M0 150 C70 130 105 95 170 110 S270 140 335 80 S430 115 500 62 S620 55 700 26 L700 190 L0 190Z"
              />
              <path
                className="line"
                d="M0 150 C70 130 105 95 170 110 S270 140 335 80 S430 115 500 62 S620 55 700 26"
              />
            </svg>
            <div className="x-labels">
              {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((day) => (
                <span key={day}>{day}</span>
              ))}
            </div>
          </div>
        </section>

        <section className="card occupancy">
          <div className="section-head">
            <div>
              <h3>Tình trạng phòng</h3>
              <p>Tổng {totalRoom} phòng</p>
            </div>
          </div>

          <div className="donut" style={donutStyle}>
            <div>
              <strong>{bookedPct}%</strong>
              <small>Đang sử dụng</small>
            </div>
          </div>

          <div className="room-legend">
            <p>
              <span><i className="dot green" />Đang sử dụng</span>
              <b>{bookedRoom}</b>
            </p>
            <p>
              <span><i className="dot gold" />Còn trống</span>
              <b>{availableRoom}</b>
            </p>
            <p>
              <span><i className="dot gray" />Tạm ngưng</span>
              <b>{unavailableRoom}</b>
            </p>
          </div>
        </section>
      </div>

      {/* 3. Danh sách Booking mới nhất (bookingDTO / bookingDTOS) & Nhật ký hoạt động (a) */}
      <div className="bottom-grid">
        <section className="card table-card">
          <div className="section-head pad">
            <div>
              <h3>Đặt phòng gần đây</h3>
            </div>
          </div>

          {loading ? (
            <div style={{ padding: 24, textAlign: 'center', color: '#737A74' }}>
              Đang tải danh sách đặt phòng...
            </div>
          ) : (
            <ReservationTable data={bookings} compact onOpen={openReservation} />
          )}
        </section>

        <section className="card operation">
          <div className="section-head" style={{ marginBottom: 10 }}>
            <div>
              <h3>Nhật ký hoạt động gần đây</h3>
              <p>{activityLogs.length} hoạt động mới nhất</p>
            </div>
          </div>

          {activityLogs.length === 0 ? (
            <p style={{ color: '#737A74', fontSize: 12, padding: '12px 0' }}>
              Chưa có nhật ký hoạt động nào.
            </p>
          ) : (
            activityLogs.map((log) => {
              const status = statusMeta(ACTIVITY_LOG_STATUS, log.status);
              return (
                <div className="op-row" key={log.id} style={{ alignItems: 'flex-start' }}>
                  <div className="time" style={{ width: 64, flexShrink: 0 }}>
                    {formatDateTime(log.createdAt)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                      <b>{log.action}</b>
                      <Badge tone={status.tone}>{status.label}</Badge>
                    </div>
                    <p style={{ marginTop: 4 }}>
                      {log.performedBy || 'Hệ thống'} · {log.target || '—'}
                    </p>
                    {log.description && (
                      <p style={{ marginTop: 2, color: '#4d5650' }}>{log.description}</p>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </section>
      </div>
    </div>
  );
}
