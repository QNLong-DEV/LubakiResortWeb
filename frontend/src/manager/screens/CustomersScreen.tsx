import { useState, useEffect } from 'react';
import axios from 'axios';
import { Icon } from '../components/Icon';
import { Badge, Search, ListPage, Pagination } from '../components/UI';
import { CustomerDTO } from '../types';
import { ACCOUNT_STATUS, statusMeta, statusOptions } from '../statuses';
import { CustomerDrawer } from '../components/CustomerDrawer';
import { API_URL } from '../utils/managerAuth';

export function CustomersScreen({ toast }: { toast?: (msg: string) => void }) {
  const [customers, setCustomers] = useState<CustomerDTO[]>([]);
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [page, setPage] = useState<number>(1);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerDTO | null>(null);
  const pageSize = 5;

  // 1. Tải danh sách khách hàng từ Backend
  const loadCustomers = () => {
    axios.get(`${API_URL}/manager/customers`)
      .then(res => setCustomers(Array.isArray(res.data) ? res.data : []))
      .catch(console.error);
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  // 2. Lọc khách hàng theo tìm kiếm và trạng thái
  const filteredList = customers.filter(c => {
    const q = search.toLowerCase().trim();
    const codeMatch = `kh-${c.accountID}`.includes(q) || String(c.accountID).includes(q);
    const nameMatch = (c.customerName || '').toLowerCase().includes(q);
    const emailMatch = (c.email || '').toLowerCase().includes(q);
    const phoneMatch = (c.phone || '').includes(q);
    if (q && !codeMatch && !nameMatch && !emailMatch && !phoneMatch) return false;

    if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
    return true;
  });

  // 3. Phân trang
  const paginatedList = filteredList.slice((page - 1) * pageSize, page * pageSize);

  return (
    <>
      <ListPage 
        title="Quản lý khách hàng" 
        subtitle="Tra cứu hồ sơ và lịch sử lưu trú của khách hàng"
      >
        <div className="filters">
          <Search 
            value={search} 
            onChange={v => { setSearch(v); setPage(1); }} 
            placeholder="Tìm mã (KH-...), tên, email, số điện thoại..."
          />
          <select 
            value={statusFilter} 
            onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
            style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, background: '#fff' }}
          >
            <option value="ALL">Tất cả trạng thái</option>
            {statusOptions(ACCOUNT_STATUS).map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        <div className="card table-card">
          <table>
            <thead>
              <tr>
                <th>Mã khách hàng</th>
                <th>Họ và tên</th>
                <th>Email</th>
                <th>Số điện thoại</th>
                <th>Lịch sử lưu trú</th>
                <th>Trạng thái</th>
                <th/>
              </tr>
            </thead>
            <tbody>
              {paginatedList.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 28, color: '#94a3b8' }}>
                    Không tìm thấy khách hàng nào phù hợp.
                  </td>
                </tr>
              ) : (
                paginatedList.map(c => (
                  <tr key={c.accountID}>
                    <td><b>KH-{c.accountID}</b></td>
                    <td><b>{c.customerName || `@${c.userName}`}</b></td>
                    <td>{c.email || '—'}</td>
                    <td>{c.phone || '—'}</td>
                    <td>
                      <small style={{ color: '#475569' }}>
                        {c.totalBookings || 0} đơn · <b style={{ color: '#059669' }}>{Number(c.totalSpent || 0).toLocaleString('vi-VN')} ₫</b>
                      </small>
                    </td>
                    <td>
                      <Badge tone={statusMeta(ACCOUNT_STATUS, c.status).tone}>
                        {statusMeta(ACCOUNT_STATUS, c.status).label}
                      </Badge>
                    </td>
                    <td>
                      <button 
                        className="icon-btn" 
                        onClick={() => setSelectedCustomer(c)}
                        title="Xem hồ sơ chi tiết và lịch sử đặt phòng"
                      >
                        <Icon name="eye"/>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          <Pagination
            current={page}
            total={filteredList.length}
            pageSize={pageSize}
            onChange={setPage}
          />
        </div>
      </ListPage>

      {/* Drawer xem chi tiết hồ sơ & lịch sử của khách hàng */}
      {selectedCustomer && (
        <CustomerDrawer
          customer={selectedCustomer}
          close={() => setSelectedCustomer(null)}
          toast={toast}
          onStatusChange={() => {
            loadCustomers();
            axios.get(`${API_URL}/manager/customers/${selectedCustomer.accountID}`)
              .then(res => {
                if (res.data) setSelectedCustomer(res.data);
              })
              .catch(console.error);
          }}
        />
      )}
    </>
  );
}
