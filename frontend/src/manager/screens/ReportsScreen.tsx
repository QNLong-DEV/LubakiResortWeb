import { useEffect, useState } from 'react';
import { Button, ListPage } from '../components/UI';
import { StaticsDTO } from './../types';
import axios from 'axios';

export function ReportsScreen() {
  const [data, setData] = useState<StaticsDTO | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [period, setPeriod] = useState('Tháng');
  const [selectedDate, setSelectedDate] = useState('2026-11-08');

  const fetchData = async () => {
    setLoading(true);
    try {
      let url = "http://localhost:8080/api/manager/statics";
      if (period === 'Ngày') {
        url = `http://localhost:8080/api/manager/statics/staticsByDayAndMonthAndYear?day=${selectedDate}`;
      } else if (period === 'Tháng') {
        url = `http://localhost:8080/api/manager/statics/staticsByMonthAndYear?day=${selectedDate}`;
      } else if (period === 'Năm') {
        url = `http://localhost:8080/api/manager/statics/staticsByYear?day=${selectedDate}`;
      }

      const res = await axios.get(url);
      setData(res.data);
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
          {['Ngày', 'Tháng', 'Năm'].map(x => (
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
        <Button tone="secondary" icon="download">Xuất Excel</Button>
        <Button tone="secondary" icon="print">Xuất PDF</Button>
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
          <h3>Đặt phòng theo loại</h3>
          {[
            ['Deluxe Garden', '42%', 124],
            ['Suite hướng biển', '31%', 92],
            ['Villa hồ bơi', '18%', 53],
            ['Phòng gia đình', '9%', 26]
          ].map((x, i) => (
            <div key={i}>
              <p>
                <span><i className={`swatch s${i}`}/>{x[0]}</span>
                <b>{x[2]} lượt</b>
              </p>
              <div><span style={{ width: `${x[1]}` }}/></div>
            </div>
          ))}
        </section>
      </div>
    </ListPage>
  );
}
