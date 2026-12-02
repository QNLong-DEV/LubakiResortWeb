import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Icon } from '../components/Icon';
import { Badge } from '../components/UI';
import {
  formatPeriodRevenueLabel,
  getStaticsRevenueUrl,
  getStaticsSeriesUrl,
  PeriodDateFilter,
  RevenuePeriod,
} from '../components/PeriodDateFilter';
import { RevenueChart } from '../components/RevenueChart';
import {
  computeDeltaBadge,
  extractPeriodTotals,
  formatMoneyVnd,
} from '../utils/revenueStats';
import { ReservationTable } from './ReservationsScreen';
import { ACTIVITY_LOG_STATUS, statusMeta } from '../statuses';
import { BookingDTO, DashBoardDTO2, RevenueSeriesDTO, StaticsDTO } from '../types';
import { API_URL } from '../utils/managerAuth';

interface DashboardScreenProps {
  openReservation: (r: BookingDTO) => void;
  managerName?: string;
  refreshKey?: number;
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

function toLocalIsoDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function DashboardScreen({ openReservation, managerName, refreshKey = 0 }: DashboardScreenProps) {
  const [data, setData] = useState<DashBoardDTO2 | null>(null);
  const currentYear = new Date().getFullYear();
  const [month, setMonth] = useState<number>(new Date().getMonth() + 1);
  const [year, setYear] = useState<number>(currentYear);
  const yearOptions = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [period, setPeriod] = useState<RevenuePeriod>('Tháng');
  const [selectedDate, setSelectedDate] = useState<string>(() => toLocalIsoDate(new Date()));
  const [revenueStatics, setRevenueStatics] = useState<StaticsDTO | null>(null);
  const [series, setSeries] = useState<RevenueSeriesDTO | null>(null);
  const [seriesLoading, setSeriesLoading] = useState(false);
  const [seriesError, setSeriesError] = useState('');

  // Gọi API lấy toàn bộ dữ liệu DashBoardDTO2 theo tháng
  useEffect(() => {
    setLoading(true);
    setError('');

    axios
      .get<DashBoardDTO2>(`${API_URL}/manager/dashboard/month?month=${month}&year=${year}`)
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
  }, [month, year, refreshKey]);

  // Gọi API chuỗi thời gian & thống kê tổng theo Ngày / Tháng / Quý / Năm và ngày đã chọn
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setSeriesLoading(true);
    setSeriesError('');

    Promise.allSettled([
      axios.get<StaticsDTO>(getStaticsRevenueUrl(period, selectedDate), {
        signal: controller.signal,
      }),
      axios.get<RevenueSeriesDTO>(getStaticsSeriesUrl(period, selectedDate), {
        signal: controller.signal,
      }),
    ])
      .then(([resStatics, resSeries]) => {
        if (!active) return;

        if (resStatics.status === 'fulfilled') {
          setRevenueStatics(resStatics.value.data);
        }
        if (resSeries.status === 'fulfilled') {
          setSeries(resSeries.value.data);
        } else if (!axios.isCancel(resSeries.reason)) {
          setSeries(null);
          setSeriesError('Không tải được chuỗi doanh thu từ máy chủ (/api/manager/statics/series).');
        }
      })
      .finally(() => {
        if (active) setSeriesLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [period, selectedDate, refreshKey]);

  const syncTopFilterToSelectedDate = (nextMonth: number, nextYear: number) => {
    setSelectedDate((prev) => {
      const [, , dayStr] = prev.split('-');
      const maxDay = new Date(nextYear, nextMonth, 0).getDate();
      const day = Math.min(Number(dayStr) || 1, maxDay);
      return `${nextYear}-${String(nextMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    });
  };

  const handleTopMonthChange = (nextMonth: number) => {
    setMonth(nextMonth);
    syncTopFilterToSelectedDate(nextMonth, year);
  };

  const handleTopYearChange = (nextYear: number) => {
    setYear(nextYear);
    syncTopFilterToSelectedDate(month, nextYear);
  };

  // Tách 4 phần dữ liệu từ DashBoardDTO2 cho dễ đọc
  const dashBoard = data?.dashBoardDTO;
  const activityLogs = data?.a ?? [];
  const fallbackStatics = revenueStatics ?? data?.staticsDTO ?? null;
  const bookings = data?.bookingDTOS ?? data?.bookingDTO ?? [];

  const { current: revCurrent, previous: revPrevious } = useMemo(
    () => extractPeriodTotals(series, period, fallbackStatics),
    [series, period, fallbackStatics],
  );

  const revenueKpis = [
    {
      label: 'Tổng doanh thu',
      value: revCurrent.totalDoanhThu,
      prev: revPrevious?.totalDoanhThu ?? null,
    },
    {
      label: 'Lưu trú',
      value: revCurrent.doanhThuBooking,
      prev: revPrevious?.doanhThuBooking ?? null,
    },
    {
      label: 'Phụ thu',
      value: revCurrent.doanhThuPhuThu,
      prev: revPrevious?.doanhThuPhuThu ?? null,
    },
    {
      label: 'Phí phạt',
      value: revCurrent.doanhThuPhiPhat,
      prev: revPrevious?.doanhThuPhiPhat ?? null,
    },
  ];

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
          <h2>Xin chào, {managerName || 'Quản lý'}</h2>
          <p>
            {loading
              ? 'Đang tải dữ liệu dashboard...'
              : `Doanh thu tháng ${month}/${year} · Công suất phòng tính tại thời điểm hiện tại.`}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <select
            aria-label="Chọn tháng"
            value={month}
            onChange={(e) => handleTopMonthChange(Number(e.target.value))}
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>
                Tháng {m}
              </option>
            ))}
          </select>
          <select
            aria-label="Chọn năm"
            value={year}
            onChange={(e) => handleTopYearChange(Number(e.target.value))}
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                Năm {y}
              </option>
            ))}
          </select>
        </div>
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
          <div className="section-head" style={{ gap: 12, flexWrap: 'wrap' }}>
            <div>
              <h3>Doanh thu & Thống kê</h3>
              <p>
                {seriesLoading
                  ? 'Đang tải dữ liệu doanh thu...'
                  : `${formatPeriodRevenueLabel(period, selectedDate)}: ${formatMoneyVnd(revCurrent.totalDoanhThu)}`}
              </p>
            </div>
            <PeriodDateFilter
              period={period}
              onPeriodChange={setPeriod}
              selectedDate={selectedDate}
              onDateChange={setSelectedDate}
            />
          </div>

          <div className="dashboard-rev-kpis">
            {revenueKpis.map((item) => {
              const delta = computeDeltaBadge(item.value, item.prev, period);
              return (
                <div className="dashboard-rev-kpi" key={item.label}>
                  <small>{item.label}</small>
                  <strong>{formatMoneyVnd(item.value)}</strong>
                  <span className={`kpi-delta ${delta.direction}`}>
                    {delta.symbol} {delta.text}
                  </span>
                </div>
              );
            })}
          </div>

          <RevenueChart
            series={series}
            period={period}
            loading={seriesLoading}
            error={seriesError}
          />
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
