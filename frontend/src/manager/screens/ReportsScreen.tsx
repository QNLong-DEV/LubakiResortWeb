import { useState } from 'react';
import { Button, ListPage } from '../components/UI';

export function ReportsScreen() {
  const [period, setPeriod] = useState('Tháng');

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
        <div className="spacer"/>
        <Button tone="secondary" icon="download">Xuất Excel</Button>
        <Button tone="secondary" icon="print">Xuất PDF</Button>
      </div>

      <div className="report-kpis">
        <div className="card">
          <p>Doanh thu đã ghi nhận</p>
          <b>{period === 'Tháng' ? '684.250.000 ₫' : '186.420.000 ₫'}</b>
          <small>Ngày ghi nhận theo trả phòng thực tế</small>
        </div>
        <div className="card">
          <p>Doanh thu lưu trú</p>
          <b>598.400.000 ₫</b>
          <small>87,5% tổng doanh thu</small>
        </div>
        <div className="card">
          <p>Dịch vụ & phụ thu</p>
          <b>85.850.000 ₫</b>
          <small>12,5% tổng doanh thu</small>
        </div>
      </div>

      <div className="report-grid">
        <section className="card revenue">
          <div className="section-head">
            <div>
              <h3>Biểu đồ doanh thu — {period} 5/2026</h3>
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
