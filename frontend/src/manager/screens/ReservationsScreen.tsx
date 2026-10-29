import { useState } from 'react';
import { Icon } from '../components/Icon';
import { Search, Select, Badge, ListPage, Pagination } from '../components/UI';
import { reservationsData } from '../data/mockData';
import { Reservation } from '../types';

export function ReservationTable({
  data,
  compact = false,
  onOpen
}: {
  data: Reservation[];
  compact?: boolean;
  onOpen: (r: Reservation) => void;
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Mã đặt phòng</th>
            <th>Khách hàng</th>
            {!compact && <th>Phòng</th>}
            <th>Nhận — Trả phòng</th>
            <th>Tổng tiền</th>
            <th>Trạng thái</th>
            <th/>
          </tr>
        </thead>
        <tbody>
          {data.map(r => (
            <tr key={r.id} onClick={() => onOpen(r)}>
              <td><b>{r.id}</b><small>{r.customer}</small></td>
              <td><b>{r.name}</b><small>{compact ? r.type : r.customer}</small></td>
              {!compact && <td><b>{r.room}</b><small>{r.type}</small></td>}
              <td><b>{r.in}</b><small>đến {r.out}</small></td>
              <td><b>{r.total}</b></td>
              <td><Badge tone={r.tone}>{r.status}</Badge></td>
              <td><button className="icon-btn"><Icon name="eye" size={17}/></button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ReservationsScreen({ open }: { open: (r: Reservation | { new: boolean }) => void }) {
  const [query, setQuery] = useState('');
  const shown = reservationsData.filter(r => 
    (r.id + r.name + r.customer).toLowerCase().includes(query.toLowerCase())
  );

  return (
    <ListPage 
      title="Quản lý đặt phòng" 
      subtitle="Theo dõi và xử lý toàn bộ yêu cầu lưu trú" 
      action="Tạo đặt phòng" 
      onAction={() => open({ new: true } as any)}
    >
      <div className="filters">
        <Search value={query} onChange={setQuery} placeholder="Tìm mã đặt phòng, khách hàng..."/>
        <Select>
          <option>Tất cả loại phòng</option>
          <option>Deluxe Garden</option>
          <option>Villa hồ bơi</option>
        </Select>
        <Select>
          <option>Tất cả trạng thái</option>
          <option>Chờ thanh toán</option>
          <option>Đã thanh toán</option>
        </Select>
        <div className="date-chip">
          <Icon name="calendar"/> 18/05/2026 – 31/05/2026
        </div>
      </div>

      <div className="card table-card">
        <div className="table-title">
          <b>{shown.length} đặt phòng</b>
          <span>Dữ liệu mẫu cập nhật gần nhất</span>
        </div>
        <ReservationTable data={shown} onOpen={open}/>
        <Pagination/>
      </div>
    </ListPage>
  );
}
