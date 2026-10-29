import { useState } from 'react';
import { Icon } from '../components/Icon';
import { Button, Badge, Search, Select, ListPage, Pagination } from '../components/UI';
import { roomsData } from '../data/mockData';

export function RoomCalendar() {
  return (
    <div className="card calendar-card">
      <div className="section-head">
        <div>
          <h3>Lịch đặt phòng</h3>
          <p>Phân biệt lịch sử dụng theo ngày và trạng thái vận hành</p>
        </div>
        <div className="date-chip">18 – 24 tháng 5, 2026</div>
      </div>
      <div className="timeline">
        <div className="tl-head">
          <b>Phòng</b>
          {['T2 18', 'T3 19', 'T4 20', 'T5 21', 'T6 22', 'T7 23', 'CN 24'].map(x => (
            <span key={x}>{x}</span>
          ))}
        </div>
        {roomsData.map((r, i) => (
          <div className="tl-row" key={r[0]}>
            <b>{r[0]}<small>{r[2]}</small></b>
            {[0, 1, 2, 3, 4, 5, 6].map((_, j) => (
              <span key={j} className={(j >= i % 3 && j <= i % 3 + 2) ? 'booked' : ''}>
                {j === i % 3 ? 'Đã đặt' : ''}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function RoomsScreen({ openForm }: { openForm: (type: string) => void }) {
  const [view, setView] = useState<'table' | 'calendar'>('table');

  return (
    <ListPage 
      title="Quản lý phòng" 
      subtitle="Quản lý thông tin, giá và lịch khai thác phòng" 
      action="Thêm phòng mới" 
      onAction={() => openForm('Thêm phòng mới')}
    >
      <div className="overview-strip">
        <div><b>48</b><span>Tổng số phòng</span></div>
        <div><b>19</b><span>Còn trống hôm nay</span></div>
        <div><b>26</b><span>Đang có khách</span></div>
        <div><b>03</b><span>Tạm ngưng hoạt động</span></div>
      </div>

      <div className="filters">
        <Search placeholder="Tìm mã hoặc số phòng..."/>
        <Select><option>Tất cả loại phòng</option></Select>
        <Select><option>Trạng thái hoạt động</option></Select>
        <Select><option>Mọi khoảng giá</option></Select>
        <div className="view-toggle">
          <button 
            className={view === 'table' ? 'on' : ''} 
            onClick={() => setView('table')}
            title="Dạng bảng"
          >
            <Icon name="menu"/>
          </button>
          <button 
            className={view === 'calendar' ? 'on' : ''} 
            onClick={() => setView('calendar')}
            title="Dạng lịch"
          >
            <Icon name="calendar"/>
          </button>
        </div>
      </div>

      {view === 'table' ? (
        <div className="card table-card">
          <table>
            <thead>
              <tr>
                <th>Mã phòng</th>
                <th>Phòng</th>
                <th>Loại phòng</th>
                <th>Giá / đêm</th>
                <th>Sức chứa</th>
                <th>Trạng thái hoạt động</th>
                <th/>
              </tr>
            </thead>
            <tbody>
              {roomsData.map(r => (
                <tr key={r[0]}>
                  <td><b>{r[0]}</b></td>
                  <td><b>{r[1]}</b></td>
                  <td>{r[2]}</td>
                  <td><b>{r[3]}</b></td>
                  <td>{r[4]}</td>
                  <td><Badge tone={r[6]}>{r[5]}</Badge></td>
                  <td>
                    <Button tone="ghost" onClick={() => openForm(`Chi tiết ${r[1]}`)}>
                      Xem chi tiết
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination/>
        </div>
      ) : (
        <RoomCalendar/>
      )}
    </ListPage>
  );
}
