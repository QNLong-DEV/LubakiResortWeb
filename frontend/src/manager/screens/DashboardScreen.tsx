import { Icon } from '../components/Icon';
import { reservationsData } from '../data/mockData';
import { ReservationTable } from './ReservationsScreen';
import { DashBoardDTO,DashBoardDTO2, Reservation,ActivityLogsDTO } from '../types';
import { useEffect, useState } from 'react';
import axios from 'axios';

interface DashboardScreenProps {
  openReservation: (r: Reservation) => void;
}

export function DashboardScreen({ openReservation }: DashboardScreenProps) {
  const [data, setData] = useState<DashBoardDTO2 | null>(null);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState(false);
  const fetchData = () => {
    setLoading(true);
    axios.get('http://localhost:8080/api/manager/dashboard/month?month=11')
      .then(res => {
        setData(res.data);
      })
      .catch(err => {
        console.error('Lỗi tải danh sách voucher:', err);
      })
      .finally(() => setLoading(false));
  };
  useEffect(() => {
    fetchData();
  },[])

  const dashboard = data?.dashBoardDTO;
  const activityLogs = data?.a;
  
  const kpis = [
    ['Tổng số phòng', dashboard?.totalRoom, '100% công suất thiết kế', 'bed'],
    ['Phòng còn trống', dashboard?.availableRoom,(dashboard?.availableRoom / dashboard?.totalRoom)*100, 'grid'],
    ['Phòng đang sử dụng', dashboard?.bookedRoom, 'Tăng 3 phòng hôm nay', 'users'],
    ['Phòng tạm ngưng', dashboard?.unavailableRoom, '2 phòng đang bảo trì', 'clock']
  ];

  return (
    <div className="stack">
      <div className="welcome">
        <div>
          <p className="eyebrow">THỨ HAI, 24 THÁNG 5</p>
          <h2>Chào buổi sáng, Quốc Anh</h2>
          <p>Đây là tình hình vận hành của Lubaki Resort hôm nay.</p>
        </div>
        <div className="date-chip">
          <Icon name="calendar"/> 18/05/2026 – 24/05/2026
        </div>
      </div>

      <div className="kpis">
        {kpis.map((k, i) => (
          <div className="kpi" key={k[0]}>
            <span className={`kpi-icon c${i}`}><Icon name={k[3]}/></span>
            <div>
              <p>{k[0]}</p>
              <b>{k[1]}</b>
              <small>{k[2]}</small>
            </div>
          </div>
        ))}
      </div>

      <div className="main-grid">
        <section className="card revenue">
          <div className="section-head">
            <div>
              <h3>Doanh thu</h3>
              <p>Doanh thu đã ghi nhận theo ngày trả phòng</p>
            </div>
            <div className="segmented">
              <button>Ngày</button>
              <button>Tuần</button>
              <button className="on">Tháng</button>
              <button>Quý</button>
            </div>
          </div>
          <div className="chart-summary">
            <div>
              <small>Tổng doanh thu</small>
              <strong>{dashboard?.doanhThu} d</strong>
              <span className="positive">↑ 12,4% so với tuần trước</span>
            </div>
            <div className="legend">
              <i/> Doanh thu lưu trú <i className="gold"/> Dịch vụ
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
                  <stop offset="0" stopColor="#214E3D" stopOpacity=".18"/>
                  <stop offset="1" stopColor="#214E3D" stopOpacity="0"/>
                </linearGradient>
              </defs>
              <path className="area" d="M0 150 C70 130 105 95 170 110 S270 140 335 80 S430 115 500 62 S620 55 700 26 L700 190 L0 190Z"/>
              <path className="line" d="M0 150 C70 130 105 95 170 110 S270 140 335 80 S430 115 500 62 S620 55 700 26"/>
            </svg>
            <div className="x-labels">
              {['T2, 18', 'T3, 19', 'T4, 20', 'T5, 21', 'T6, 22', 'T7, 23', 'CN, 24'].map(x => (
                <span key={x}>{x}</span>
              ))}
            </div>
          </div>
        </section>

        <section className="card occupancy">
          <div className="section-head">
            <div>
              <h3>Tình trạng phòng</h3>
              <p>Cập nhật lúc 09:42</p>
            </div>
            <button className="icon-btn"><Icon name="more"/></button>
          </div>
          <div className="donut">
            <div>
              <strong>54%</strong>
              <small>Đang sử dụng</small>
            </div>
          </div>
          <div className="room-legend">
            <p><span><i className="dot green"/>Đang sử dụng</span><b>26</b></p>
            <p><span><i className="dot gold"/>Còn trống</span><b>19</b></p>
            <p><span><i className="dot gray"/>Tạm ngưng</span><b>03</b></p>
          </div>
        </section>
      </div>

      <div className="bottom-grid">
        <section className="card table-card">
          <div className="section-head pad">
            <div>
              <h3>Đặt phòng gần đây</h3>
              <p>5 yêu cầu mới nhất</p>
            </div>
            <button className="text-btn">Xem tất cả <Icon name="chevron" size={15}/></button>
          </div>
          <ReservationTable data={reservationsData.slice(0, 4)} compact onOpen={openReservation}/>
        </section>

        <section className="card operation">
          <div className="section-head">
            <div>
              <h3>Vận hành hôm nay</h3>
              <p>Nhận và trả phòng sắp tới</p>
            </div>
          </div>
          {activityLogs && activityLogs.length > 0 ? (
  activityLogs.map((item) => (
    <div className="op-row" key={item.id}>
      <div className="time">
        {new Date(item.createdAt).toLocaleTimeString('vi-VN', {
          hour: '2-digit',
          minute: '2-digit'
        })}
      </div>

      <span className={`op-icon ${item.status !== 'SUCCESS' ? 'out' : ''}`}>
        {item.status === 'SUCCESS' ? '✓' : '↗'}
      </span>

      <div>
        <b>{item.action}</b>
        <p>{item.description}</p>
        <small>{item.target} · {item.performedBy}</small>
      </div>
    </div>
  ))
) : (
  <p>Chưa có hoạt động nào.</p>
)}
          <div className="notice">
            <Icon name="bell"/>
            <div>
              <b>2 yêu cầu cần xử lý</b>
              <p>Một đặt phòng sắp hết hạn thanh toán.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
