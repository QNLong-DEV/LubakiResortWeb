import { useEffect, useMemo, useState } from 'react';
import { Button, ListPage } from '../components/UI';
import {
  StaticsDTO,
  RoomTypeStatDTO,
  RoomRatingStatDTO,
  VoucherStatDTO,
  RevenueSeriesDTO,
} from './../types';
import { ReportExportModal } from '../components/ReportExportModal';
import {
  getStaticsRevenueUrl,
  getStaticsSeriesUrl,
  PeriodDateFilter,
  RevenuePeriod,
} from '../components/PeriodDateFilter';
import { RevenueChart } from '../components/RevenueChart';
import { RevenueStructureDonut } from '../components/RevenueStructureDonut';
import {
  computeDeltaBadge,
  extractPeriodTotals,
  formatMoneyVnd,
} from '../utils/revenueStats';
import axios from 'axios';

export function ReportsScreen() {
  const [data, setData] = useState<StaticsDTO | null>(null);
  const [series, setSeries] = useState<RevenueSeriesDTO | null>(null);
  const [seriesLoading, setSeriesLoading] = useState(false);
  const [seriesError, setSeriesError] = useState('');
  const [roomTypeStats, setRoomTypeStats] = useState<RoomTypeStatDTO[]>([]);
  const [ratingStats, setRatingStats] = useState<RoomRatingStatDTO[]>([]);
  const [voucherStats, setVoucherStats] = useState<VoucherStatDTO[]>([]);
  const [exportMode, setExportMode] = useState<'excel' | 'pdf' | null>(null);
  const [period, setPeriod] = useState<RevenuePeriod>('Tháng');
  const [selectedDate, setSelectedDate] = useState('2026-11-08');

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const loadReports = async () => {
      setSeriesLoading(true);
      setSeriesError('');

      const url = getStaticsRevenueUrl(period, selectedDate);
      let roomTypeUrl = `http://localhost:8080/api/manager/statics/roomTypeByMonth?date=${selectedDate}`;
      let code = 'MONTH';

      if (period === 'Ngày') {
        roomTypeUrl = `http://localhost:8080/api/manager/statics/roomType?date=${selectedDate}`;
        code = 'DAY';
      } else if (period === 'Quý') {
        roomTypeUrl = `http://localhost:8080/api/manager/statics/roomTypeByQuarter?date=${selectedDate}`;
        code = 'QUARTER';
      } else if (period === 'Năm') {
        roomTypeUrl = `http://localhost:8080/api/manager/statics/roomTypeByYear?date=${selectedDate}`;
        code = 'YEAR';
      }

      const [resRev, resSeries, resRoom, resRating, resVoucher] = await Promise.allSettled([
        axios.get<StaticsDTO>(url, { signal: controller.signal }),
        axios.get<RevenueSeriesDTO>(getStaticsSeriesUrl(period, selectedDate), {
          signal: controller.signal,
        }),
        axios.get<RoomTypeStatDTO[]>(roomTypeUrl, { signal: controller.signal }),
        axios.get<RoomRatingStatDTO[]>(
          `http://localhost:8080/api/manager/statics/ratings?period=${code}&date=${selectedDate}`,
          { signal: controller.signal },
        ),
        axios.get<VoucherStatDTO[]>(
          `http://localhost:8080/api/manager/statics/vouchers?period=${code}&date=${selectedDate}`,
          { signal: controller.signal },
        ),
      ]);

      if (!active) return;

      if (resRev.status === 'fulfilled') {
        setData(resRev.value.data);
      }
      if (resSeries.status === 'fulfilled') {
        setSeries(resSeries.value.data);
      } else if (!axios.isCancel(resSeries.reason)) {
        setSeries(null);
        setSeriesError('Không tải được chuỗi doanh thu từ máy chủ (/api/manager/statics/series).');
      }
      setRoomTypeStats(
        resRoom.status === 'fulfilled' && Array.isArray(resRoom.value.data)
          ? resRoom.value.data
          : [],
      );
      setRatingStats(
        resRating.status === 'fulfilled' && Array.isArray(resRating.value.data)
          ? resRating.value.data
          : [],
      );
      setVoucherStats(
        resVoucher.status === 'fulfilled' && Array.isArray(resVoucher.value.data)
          ? resVoucher.value.data
          : [],
      );
      setSeriesLoading(false);
    };

    loadReports();

    return () => {
      active = false;
      controller.abort();
    };
  }, [period, selectedDate]);

  const { current: kpiCurrent, previous: kpiPrevious } = useMemo(
    () => extractPeriodTotals(series, period, data),
    [series, period, data],
  );

  const exportStaticsData = useMemo<StaticsDTO | null>(() => {
    if (series && series.points?.length) {
      return kpiCurrent;
    }
    return data;
  }, [series, kpiCurrent, data]);

  const sortedRoomTypeStats = useMemo(
    () => [...roomTypeStats].sort((a, b) => (b.soLuongRoom || 0) - (a.soLuongRoom || 0)),
    [roomTypeStats],
  );

  const sortedRatingStats = useMemo(
    () =>
      [...ratingStats].sort(
        (a, b) => Number(b.avgRating) - Number(a.avgRating) || b.reviewCount - a.reviewCount,
      ),
    [ratingStats],
  );

  const maxVoucherBarValue = useMemo(
    () =>
      Math.max(
        1,
        ...voucherStats.map((v) =>
          Math.max(Number(v.totalRevenue || 0), Number(v.totalDiscount || 0)),
        ),
      ),
    [voucherStats],
  );

  const percentShare = (part: number, total: number) => {
    if (!total) return '0%';
    return ((part / total) * 100).toFixed(1) + '%';
  };

  const kpiCards = [
    {
      label: 'Doanh thu đã ghi nhận',
      value: kpiCurrent.totalDoanhThu,
      prev: kpiPrevious?.totalDoanhThu ?? null,
      note: 'Ngày ghi nhận theo trả phòng thực tế',
    },
    {
      label: 'Doanh thu lưu trú',
      value: kpiCurrent.doanhThuBooking,
      prev: kpiPrevious?.doanhThuBooking ?? null,
      note: `${percentShare(kpiCurrent.doanhThuBooking, kpiCurrent.totalDoanhThu)} tổng doanh thu`,
    },
    {
      label: 'Dịch vụ & phụ thu',
      value: kpiCurrent.doanhThuPhuThu,
      prev: kpiPrevious?.doanhThuPhuThu ?? null,
      note: `${percentShare(kpiCurrent.doanhThuPhuThu, kpiCurrent.totalDoanhThu)} tổng doanh thu`,
    },
    {
      label: 'Phí phạt hủy',
      value: kpiCurrent.doanhThuPhiPhat,
      prev: kpiPrevious?.doanhThuPhiPhat ?? null,
      note: `Ghi nhận theo ngày hủy · ${percentShare(kpiCurrent.doanhThuPhiPhat, kpiCurrent.totalDoanhThu)} tổng doanh thu`,
    },
  ];

  return (
    <ListPage
      title="Báo cáo & thống kê"
      subtitle="Hiệu quả vận hành dựa trên doanh thu đã ghi nhận"
    >
      <div className="report-actions">
        <PeriodDateFilter
          period={period}
          onPeriodChange={setPeriod}
          selectedDate={selectedDate}
          onDateChange={setSelectedDate}
        />

        <div className="spacer"/>
        <Button tone="secondary" icon="download" onClick={() => setExportMode('excel')}>Xuất Excel</Button>
        <Button tone="secondary" icon="print" onClick={() => setExportMode('pdf')}>Xuất PDF</Button>
      </div>

      <div className="report-kpis">
        {kpiCards.map((item) => {
          const delta = computeDeltaBadge(item.value, item.prev, period);
          return (
            <div className="card" key={item.label}>
              <p>{item.label}</p>
              <b>{formatMoneyVnd(item.value)}</b>
              <div className={`kpi-delta ${delta.direction}`}>
                <span>{delta.symbol} {delta.text}</span>
                <span style={{ fontWeight: 400, color: 'var(--muted)' }}>{delta.compareLabel}</span>
              </div>
              <small style={{ display: 'block', marginTop: 4 }}>{item.note}</small>
            </div>
          );
        })}
      </div>

      <div className="report-grid">
        <section className="card revenue">
          <div className="section-head">
            <div>
              <h3>Biểu đồ doanh thu — {period} ({selectedDate})</h3>
              <p>Phân bổ theo Lưu trú, Phụ thu và Phí phạt</p>
            </div>
          </div>

          <RevenueChart
            series={series}
            period={period}
            loading={seriesLoading}
            error={seriesError}
          />
        </section>

        <section className="card rev-donut-card">
          <RevenueStructureDonut
            totals={kpiCurrent}
            loading={seriesLoading}
            subtitle={`Cơ cấu kỳ ${period.toLowerCase()} (${selectedDate})`}
          />
        </section>
      </div>

      <div className="report-grid-equal">
        <section className="card breakdown">
          <div className="section-head" style={{ marginBottom: 12 }}>
            <div>
              <h3>Đặt phòng theo loại</h3>
              <p style={{ fontSize: 12, color: 'var(--muted)', margin: 0 }}>
                Số lượt theo ngày trả phòng thực tế (xếp từ cao xuống thấp)
              </p>
            </div>
          </div>
          {sortedRoomTypeStats.length === 0 ? (
            <p style={{ color: 'var(--muted)', fontStyle: 'italic', fontSize: 13, marginTop: 12 }}>
              Không có dữ liệu đặt phòng trong thời gian này.
            </p>
          ) : (
            (() => {
              const totalRooms = sortedRoomTypeStats.reduce((sum, item) => sum + (item.soLuongRoom || 0), 0);
              return sortedRoomTypeStats.map((x, i) => {
                const percent = totalRooms > 0 ? ((x.soLuongRoom / totalRooms) * 100).toFixed(1) : '0';
                return (
                  <div key={x.nhomPhong || i}>
                    <p>
                      <span>
                        <i className={`swatch s${i % 4}`}/>
                        <b>{x.nhomPhong}</b>
                        <small style={{ color: 'var(--muted)' }}>({percent}%)</small>
                      </span>
                      <b>{x.soLuongRoom} lượt</b>
                    </p>
                    <div><span style={{ width: `${percent}%` }}/></div>
                  </div>
                );
              });
            })()
          )}
        </section>

        <section className="card breakdown">
          <div className="section-head" style={{ marginBottom: 12 }}>
            <div>
              <h3>Mức độ hài lòng theo loại phòng</h3>
              <p style={{ fontSize: 12, color: 'var(--muted)', margin: 0 }}>
                Điểm trung bình trên thang 5 sao
              </p>
            </div>
          </div>
          {sortedRatingStats.length === 0 ? (
            <p style={{ color: 'var(--muted)', fontSize: 13 }}>Chưa có đánh giá trong kỳ này.</p>
          ) : sortedRatingStats.map((x, i) => (
            <div key={x.typeName}>
              <p>
                <span><b>#{i + 1} {x.typeName}</b> <small style={{ color: 'var(--muted)' }}>({x.reviewCount} lượt)</small></span>
                <b>★ {Number(x.avgRating).toFixed(1)} / 5</b>
              </p>
              <div><span style={{ width: `${(Number(x.avgRating) / 5) * 100}%` }} /></div>
            </div>
          ))}
        </section>
      </div>

      <section className="card table-card" style={{ padding: 20 }}>
        <div className="section-head" style={{ marginBottom: 12 }}>
          <div>
            <h3>Hiệu quả khuyến mãi (Voucher)</h3>
            <p style={{ fontSize: 12, color: 'var(--muted)', margin: 0 }}>
              So sánh doanh thu mang về (xanh) và chi phí đã giảm (đỏ)
            </p>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Mã</th>
                <th>Lượt dùng</th>
                <th>Doanh thu</th>
                <th>Đã giảm</th>
                <th>So sánh doanh thu / giảm giá</th>
              </tr>
            </thead>
            <tbody>
              {voucherStats.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: 'var(--muted)', padding: 18 }}>
                    Chưa có voucher nào.
                  </td>
                </tr>
              ) : voucherStats.map((v) => {
                const revVal = Number(v.totalRevenue || 0);
                const discVal = Number(v.totalDiscount || 0);
                const revPct = Math.round((revVal / maxVoucherBarValue) * 100);
                const discPct = Math.round((discVal / maxVoucherBarValue) * 100);
                return (
                  <tr key={v.voucherCode}>
                    <td><b>{v.voucherCode}</b> ({v.discountPercent}%)</td>
                    <td>{v.usedCount}</td>
                    <td><b>{revVal.toLocaleString('vi-VN')} ₫</b></td>
                    <td style={{ color: '#dc2626' }}>{discVal.toLocaleString('vi-VN')} ₫</td>
                    <td>
                      <div className="voucher-bars">
                        <div className="voucher-bar-row" title={`Doanh thu: ${formatMoneyVnd(revVal)}`}>
                          <span style={{ width: 22 }}>DT</span>
                          <div className="voucher-bar-track">
                            <div className="voucher-bar-fill rev" style={{ width: `${revPct}%` }} />
                          </div>
                        </div>
                        <div className="voucher-bar-row" title={`Đã giảm: ${formatMoneyVnd(discVal)}`}>
                          <span style={{ width: 22 }}>Giảm</span>
                          <div className="voucher-bar-track">
                            <div className="voucher-bar-fill disc" style={{ width: `${discPct}%` }} />
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {exportMode && (
        <ReportExportModal
          mode={exportMode}
          period={period}
          selectedDate={selectedDate}
          data={exportStaticsData}
          roomTypeStats={sortedRoomTypeStats}
          ratingStats={sortedRatingStats}
          voucherStats={voucherStats}
          close={() => setExportMode(null)}
        />
      )}
    </ListPage>
  );
}
