import { useEffect, useMemo, useState } from 'react';
import { Button, ListPage } from '../components/UI';
import {
  StaticsDTO,
  RoomTypeStatDTO,
  RoomRatingStatDTO,
  VoucherStatDTO,
  RevenueSeriesDTO,
  AiReportInsightResponse,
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
import { API_URL, getErrorMessage, toLocalDateString } from '../utils/managerAuth';
import axios from 'axios';

export function ReportsScreen({ toast }: { toast?: (msg: string) => void }) {
  const [data, setData] = useState<StaticsDTO | null>(null);
  const [series, setSeries] = useState<RevenueSeriesDTO | null>(null);
  const [seriesLoading, setSeriesLoading] = useState(false);
  const [seriesError, setSeriesError] = useState('');
  const [roomTypeStats, setRoomTypeStats] = useState<RoomTypeStatDTO[]>([]);
  const [ratingStats, setRatingStats] = useState<RoomRatingStatDTO[]>([]);
  const [voucherStats, setVoucherStats] = useState<VoucherStatDTO[]>([]);
  const [voucherFilter, setVoucherFilter] = useState<string>('ALL');
  const [exportMode, setExportMode] = useState<'excel' | 'pdf' | null>(null);
  const [period, setPeriod] = useState<RevenuePeriod>('Tháng');
  const [selectedDate, setSelectedDate] = useState<string>(() => toLocalDateString());
  const [aiInsight, setAiInsight] = useState<AiReportInsightResponse | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const periodCode = period === 'Ngày' ? 'DAY' : period === 'Quý' ? 'QUARTER' : period === 'Năm' ? 'YEAR' : 'MONTH';

  const handleAnalyzeAi = () => {
    if (aiLoading) return;
    setAiLoading(true);
    setAiError('');
    axios.post<AiReportInsightResponse>(`${API_URL}/manager/statics/ai-insight`, null, {
      params: { period: periodCode, date: selectedDate },
    })
      .then((res) => {
        setAiInsight(res.data);
      })
      .catch((err) => {
        const msg = getErrorMessage(err, 'Không thể phân tích báo cáo bằng AI lúc này.');
        setAiError(msg);
        toast?.(msg);
      })
      .finally(() => {
        setAiLoading(false);
      });
  };

  useEffect(() => {
    setAiInsight(null);
    setAiError('');
    const controller = new AbortController();
    let active = true;

    const loadReports = async () => {
      setSeriesLoading(true);
      setSeriesError('');

      const url = getStaticsRevenueUrl(period, selectedDate);
      let roomTypeUrl = `${API_URL}/manager/statics/roomTypeByMonth?date=${selectedDate}`;
      let code = 'MONTH';

      if (period === 'Ngày') {
        roomTypeUrl = `${API_URL}/manager/statics/roomType?date=${selectedDate}`;
        code = 'DAY';
      } else if (period === 'Quý') {
        roomTypeUrl = `${API_URL}/manager/statics/roomTypeByQuarter?date=${selectedDate}`;
        code = 'QUARTER';
      } else if (period === 'Năm') {
        roomTypeUrl = `${API_URL}/manager/statics/roomTypeByYear?date=${selectedDate}`;
        code = 'YEAR';
      }

      const [resRev, resSeries, resRoom, resRating, resVoucher] = await Promise.allSettled([
        axios.get<StaticsDTO>(url, { signal: controller.signal }),
        axios.get<RevenueSeriesDTO>(getStaticsSeriesUrl(period, selectedDate), {
          signal: controller.signal,
        }),
        axios.get<RoomTypeStatDTO[]>(roomTypeUrl, { signal: controller.signal }),
        axios.get<RoomRatingStatDTO[]>(
          `${API_URL}/manager/statics/ratings?period=${code}&date=${selectedDate}`,
          { signal: controller.signal },
        ),
        axios.get<VoucherStatDTO[]>(
          `${API_URL}/manager/statics/vouchers?period=${code}&date=${selectedDate}`,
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

  const { current: seriesTotals, previous: kpiPrevious } = useMemo(
    () => extractPeriodTotals(series, period, data),
    [series, period, data],
  );

  // Ưu tiên số tổng chính xác (BigDecimal) từ backend StaticsDTO khi có (TV-10)
  const kpiCurrent = useMemo(
    () =>
      data
        ? {
            doanhThuBooking: Number(data.doanhThuBooking ?? 0),
            doanhThuPhuThu: Number(data.doanhThuPhuThu ?? 0),
            doanhThuPhiPhat: Number(data.doanhThuPhiPhat ?? 0),
            totalDoanhThu: Number(data.totalDoanhThu ?? 0),
          }
        : seriesTotals,
    [data, seriesTotals],
  );

  const exportStaticsData = useMemo<StaticsDTO | null>(() => {
    return data ?? (series && series.points?.length ? kpiCurrent : null);
  }, [data, series, kpiCurrent]);

  const hasRevenueData = Number(kpiCurrent.totalDoanhThu || 0) > 0;

  const sortedRoomTypeStats = useMemo(
    () => [...roomTypeStats].sort((a, b) => (b.soLuongRoom || 0) - (a.soLuongRoom || 0)),
    [roomTypeStats],
  );

  const hasRoomTypeBookings = sortedRoomTypeStats.some((item) => (item.soLuongRoom || 0) > 0);

  const sortedRatingStats = useMemo(
    () =>
      [...ratingStats].sort(
        (a, b) => Number(b.avgRating) - Number(a.avgRating) || b.reviewCount - a.reviewCount,
      ),
    [ratingStats],
  );

  const filteredVoucherStats = useMemo(
    () => (voucherFilter === 'ALL'
      ? voucherStats
      : voucherStats.filter((v) => v.voucherCode === voucherFilter)),
    [voucherStats, voucherFilter],
  );

  const maxVoucherBarValue = useMemo(
    () =>
      Math.max(
        1,
        ...filteredVoucherStats.map((v) =>
          Math.max(Number(v.totalRevenue || 0), Number(v.totalDiscount || 0)),
        ),
      ),
    [filteredVoucherStats],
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
        <button
          type="button"
          className="ai-suggest-btn"
          disabled={seriesLoading || aiLoading}
          onClick={handleAnalyzeAi}
        >
          {aiLoading ? 'Đang phân tích...' : '✨ Phân tích bằng AI'}
        </button>
        <Button
          tone="secondary"
          icon="download"
          disabled={seriesLoading || !exportStaticsData}
          onClick={() => setExportMode('excel')}
        >
          Xuất Excel
        </Button>
        <Button
          tone="secondary"
          icon="print"
          disabled={seriesLoading || !exportStaticsData}
          onClick={() => setExportMode('pdf')}
        >
          Xuất PDF
        </Button>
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

      {(aiLoading || aiError || aiInsight) && (
        <section className="card ai-report-card">
          <div className="ai-suggest-head">
            <div className="ai-suggest-title">
              <b>✨ Nhận xét thống kê bằng AI</b>
              <small style={{ color: 'var(--muted)' }}>Kỳ {period.toLowerCase()} ({selectedDate})</small>
            </div>
            <div className="ai-suggest-actions">
              {!aiLoading && (
                <button type="button" className="ai-mini-btn" onClick={handleAnalyzeAi}>
                  ↻ Phân tích lại
                </button>
              )}
              <button
                type="button"
                className="ai-mini-btn"
                title="Đóng nhận xét AI"
                onClick={() => { setAiInsight(null); setAiError(''); }}
              >
                ✕
              </button>
            </div>
          </div>

          {aiLoading && (
            <p className="ai-suggest-status">Đang tổng hợp doanh thu, voucher và đánh giá khách hàng...</p>
          )}

          {!aiLoading && aiError && (
            <p className="ai-suggest-error">{aiError}</p>
          )}

          {!aiLoading && aiInsight && (
            <div className="ai-report-grid">
              <div className="ai-report-box wide">
                <h4>1. Nhận định tổng quan</h4>
                <p>{aiInsight.summary}</p>
              </div>
              <div className="ai-report-box">
                <h4>2. Điểm bất thường</h4>
                {aiInsight.anomalies.length === 0 ? (
                  <p className="muted">Không ghi nhận bất thường.</p>
                ) : (
                  <ul>
                    {aiInsight.anomalies.map((item, idx) => <li key={idx}>{item}</li>)}
                  </ul>
                )}
              </div>
              <div className="ai-report-box">
                <h4>3. Đề xuất hành động</h4>
                {aiInsight.recommendations.length === 0 ? (
                  <p className="muted">Chưa có đề xuất thêm.</p>
                ) : (
                  <ul>
                    {aiInsight.recommendations.map((item, idx) => <li key={idx}>{item}</li>)}
                  </ul>
                )}
              </div>
            </div>
          )}
        </section>
      )}

      {!seriesLoading && !hasRevenueData && (
        <div style={{ padding: '10px 14px', borderRadius: 8, background: '#f8fafc', border: '1px dashed #cbd5e1', color: '#64748b', fontSize: 13 }}>
          Không có dữ liệu doanh thu trong khoảng thời gian đã chọn.
        </div>
      )}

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
          {!hasRoomTypeBookings ? (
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
                      <b>{x.soLuongRoom} lượt · {formatMoneyVnd(x.doanhThuRoom ?? 0)}</b>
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
        <div className="section-head" style={{ marginBottom: 12, gap: 12, flexWrap: 'wrap' }}>
          <div>
            <h3>Hiệu quả khuyến mãi (Voucher)</h3>
            <p style={{ fontSize: 12, color: 'var(--muted)', margin: 0 }}>
              So sánh doanh thu mang về (xanh) và chi phí đã giảm (đỏ)
            </p>
          </div>
          <select
            aria-label="Chọn voucher"
            value={voucherFilter}
            onChange={(e) => setVoucherFilter(e.target.value)}
            style={{ padding: '7px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, background: '#fff' }}
          >
            <option value="ALL">Tất cả voucher ({voucherStats.length})</option>
            {voucherStats.map((v) => (
              <option key={v.voucherCode} value={v.voucherCode}>
                {v.voucherCode} (-{v.discountPercent}%)
              </option>
            ))}
          </select>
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
              {filteredVoucherStats.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: 'var(--muted)', padding: 18 }}>
                    Chưa có voucher nào.
                  </td>
                </tr>
              ) : filteredVoucherStats.map((v) => {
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
          aiInsight={aiInsight}
          toast={toast}
          close={() => setExportMode(null)}
        />
      )}
    </ListPage>
  );
}
