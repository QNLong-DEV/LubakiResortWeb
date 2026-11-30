import { useEffect, useState } from 'react';
import { Button, ListPage } from '../components/UI';
import { StaticsDTO, RoomTypeStatDTO, RoomRatingStatDTO, VoucherStatDTO } from './../types';
import { ReportExportModal } from '../components/ReportExportModal';
import axios from 'axios';

export function ReportsScreen() {
  const [data, setData] = useState<StaticsDTO | null>(null);
  const [roomTypeStats, setRoomTypeStats] = useState<RoomTypeStatDTO[]>([]);
  const [ratingStats, setRatingStats] = useState<RoomRatingStatDTO[]>([]);
  const [voucherStats, setVoucherStats] = useState<VoucherStatDTO[]>([]);
  const [exportMode, setExportMode] = useState<'excel' | 'pdf' | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [period, setPeriod] = useState('Tháng');
  const [selectedDate, setSelectedDate] = useState('2026-11-08');

  const fetchData = async () => {
    setLoading(true);
    try {
      let url = `http://localhost:8080/api/manager/statics/staticsByMonthAndYear?day=${selectedDate}`;
      let roomTypeUrl = `http://localhost:8080/api/manager/statics/roomTypeByMonth?date=${selectedDate}`;
      let code = 'MONTH';

      if (period === 'Ngày') {
        url = `http://localhost:8080/api/manager/statics/staticsByDayAndMonthAndYear?day=${selectedDate}`;
        roomTypeUrl = `http://localhost:8080/api/manager/statics/roomType?date=${selectedDate}`;
        code = 'DAY';
      } else if (period === 'Quý') {
        url = `http://localhost:8080/api/manager/statics/staticsByQuarterAndYear?day=${selectedDate}`;
        roomTypeUrl = `http://localhost:8080/api/manager/statics/roomTypeByQuarter?date=${selectedDate}`;
        code = 'QUARTER';
      } else if (period === 'Năm') {
        url = `http://localhost:8080/api/manager/statics/staticsByYear?day=${selectedDate}`;
        roomTypeUrl = `http://localhost:8080/api/manager/statics/roomTypeByYear?date=${selectedDate}`;
        code = 'YEAR';
      }

      const [resRev, resRoom, resRating, resVoucher] = await Promise.all([
        axios.get(url),
        axios.get(roomTypeUrl).catch(err => {
          console.warn("Lỗi tải thống kê loại phòng:", err);
          return { data: [] };
        }),
        axios.get(`http://localhost:8080/api/manager/statics/ratings?period=${code}&date=${selectedDate}`).catch(() => ({ data: [] })),
        axios.get(`http://localhost:8080/api/manager/statics/vouchers?period=${code}&date=${selectedDate}`).catch(() => ({ data: [] }))
      ]);

      setData(resRev.data);
      setRoomTypeStats(Array.isArray(resRoom.data) ? resRoom.data : []);
      setRatingStats(Array.isArray(resRating.data) ? resRating.data : []);
      setVoucherStats(Array.isArray(resVoucher.data) ? resVoucher.data : []);
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [period, selectedDate]);

  const percentBooking = (doanhThuBooking: number, doanhThuTotal: number) => {
    if (!doanhThuTotal) return '0%';
    return ((doanhThuBooking / doanhThuTotal) * 100).toFixed(1) + '%';
  };

  const percentPhuThu = (doanhThuPhuThu: number, doanhThuTotal: number) => {
    if (!doanhThuTotal) return '0%';
    return ((doanhThuPhuThu / doanhThuTotal) * 100).toFixed(1) + '%';
  };

  return (
    <ListPage 
      title="Báo cáo & thống kê" 
      subtitle="Hiệu quả vận hành dựa trên doanh thu đã ghi nhận"
    >
      <div className="report-actions">
        <div className="segmented">
          {['Ngày', 'Tháng', 'Quý', 'Năm'].map(x => (
            <button key={x} className={period === x ? 'on' : ''} onClick={() => setPeriod(x)}>
              {x}
            </button>
          ))}
        </div>

        {/* Ô chọn lịch lọc theo ngày / tháng / năm */}
        <input 
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          style={{
            padding: '6px 12px',
            borderRadius: '8px',
            border: '1px solid #c9d2c6',
            background: '#ffffff',
            fontSize: '13px',
            color: '#214e3d',
            cursor: 'pointer',
            outline: 'none',
            fontFamily: 'inherit'
          }}
        />

        <div className="spacer"/>
        <Button tone="secondary" icon="download" onClick={() => setExportMode('excel')}>Xuất Excel</Button>
        <Button tone="secondary" icon="print" onClick={() => setExportMode('pdf')}>Xuất PDF</Button>
      </div>

      <div className="report-kpis">
        <div className="card">
          <p>Doanh thu đã ghi nhận</p>
          <b>{data?.totalDoanhThu?.toLocaleString()} ₫</b>
          <small>Ngày ghi nhận theo trả phòng thực tế</small>
        </div>
        <div className="card">
          <p>Doanh thu lưu trú</p>
          <b>{data?.doanhThuBooking?.toLocaleString()} ₫</b>
          <small>{percentBooking(data?.doanhThuBooking ?? 0, data?.totalDoanhThu ?? 0)} tổng doanh thu</small>
        </div>
        <div className="card">
          <p>Dịch vụ & phụ thu</p>
          <b>{data?.doanhThuPhuThu?.toLocaleString()} ₫</b>
          <small>{percentPhuThu(data?.doanhThuPhuThu ?? 0, data?.totalDoanhThu ?? 0)} tổng doanh thu</small>
        </div>
        <div className="card">
          <p>Phí phạt hủy</p>
          <b>{(data?.doanhThuPhiPhat ?? 0).toLocaleString()} ₫</b>
          <small>Ghi nhận theo ngày hủy · {percentPhuThu(data?.doanhThuPhiPhat ?? 0, data?.totalDoanhThu ?? 0)} tổng doanh thu</small>
        </div>
      </div>

      <div className="report-grid">
        <section className="card revenue">
          <div className="section-head">
            <div>
              <h3>Biểu đồ doanh thu — {period} ({selectedDate})</h3>
              <p>Đơn vị: triệu đồng</p>
            </div>
          </div>
          <div className="bar-chart">
            {[62, 75, 48, 88, 70, 94, 82, 68, 90, 76, 98, 86].map((x, i) => (
              <div key={i}>
                <span style={{ height: `${x}%` }}/>
                <small>{i + 1}</small>
              </div>
            ))}
          </div>
        </section>

        <section className="card breakdown">
          <div className="section-head" style={{ marginBottom: 12 }}>
            <div>
              <h3>Đặt phòng theo loại</h3>
              <p style={{ fontSize: 12, color: '#64748b', margin: 0 }}>Số lượt theo ngày trả phòng thực tế</p>
            </div>
          </div>
          {roomTypeStats.length === 0 ? (
            <p style={{ color: '#888', fontStyle: 'italic', fontSize: 13, marginTop: 12 }}>
              Không có dữ liệu đặt phòng trong thời gian này.
            </p>
          ) : (
            (() => {
              const totalRooms = roomTypeStats.reduce((sum, item) => sum + (item.soLuongRoom || 0), 0);
              return roomTypeStats.map((x, i) => {
                const percent = totalRooms > 0 ? ((x.soLuongRoom / totalRooms) * 100).toFixed(1) : '0';
                return (
                  <div key={x.nhomPhong || i}>
                    <p>
                      <span>
                        <i className={`swatch s${i % 4}`}/>
                        <b>{x.nhomPhong}</b>
                        <small style={{ color: '#64748b' }}>({percent}%)</small>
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
      </div>

      <div className="report-grid" style={{ marginTop: 18 }}>
        <section className="card breakdown">
          <h3>Mức độ hài lòng theo loại phòng</h3>
          {ratingStats.length === 0 ? (
            <p style={{ color: '#888', fontSize: 13 }}>Chưa có đánh giá trong kỳ này.</p>
          ) : ratingStats.map((x, i) => (
            <div key={x.typeName}>
              <p>
                <span><b>#{i + 1} {x.typeName}</b> <small style={{ color: '#64748b' }}>({x.reviewCount} lượt)</small></span>
                <b>★ {Number(x.avgRating).toFixed(1)} / 5</b>
              </p>
              <div><span style={{ width: `${(Number(x.avgRating) / 5) * 100}%` }} /></div>
            </div>
          ))}
        </section>

        <section className="card table-card" style={{ padding: 20 }}>
          <h3 style={{ marginTop: 0 }}>Hiệu quả khuyến mãi (Voucher)</h3>
          <table>
            <thead>
              <tr>
                <th>Mã</th>
                <th>Lượt dùng</th>
                <th>Doanh thu</th>
                <th>Đã giảm</th>
              </tr>
            </thead>
            <tbody>
              {voucherStats.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', color: '#888', padding: 18 }}>
                    Chưa có voucher nào.
                  </td>
                </tr>
              ) : voucherStats.map((v) => (
                <tr key={v.voucherCode}>
                  <td><b>{v.voucherCode}</b> ({v.discountPercent}%)</td>
                  <td>{v.usedCount}</td>
                  <td><b>{Number(v.totalRevenue || 0).toLocaleString('vi-VN')} ₫</b></td>
                  <td style={{ color: '#dc2626' }}>{Number(v.totalDiscount || 0).toLocaleString('vi-VN')} ₫</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      {exportMode && (
        <ReportExportModal
          mode={exportMode}
          period={period}
          selectedDate={selectedDate}
          data={data}
          roomTypeStats={roomTypeStats}
          ratingStats={ratingStats}
          voucherStats={voucherStats}
          close={() => setExportMode(null)}
        />
      )}
    </ListPage>
  );
}
