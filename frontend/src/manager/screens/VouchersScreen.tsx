import { useEffect, useState } from 'react';
import axios from 'axios';
import { Button, Badge, Search, ListPage, Pagination } from '../components/UI';
import { VoucherDTO } from '../types';
import { VOUCHER_STATUS, statusMeta, statusOptions } from '../statuses';
import { API_URL } from '../utils/managerAuth';

export function VouchersScreen({ openForm }: { openForm?: (title: string) => void }) {
  const [vouchers, setVouchers] = useState<VoucherDTO[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const pageSize = 5;

  // 1. Quản lý trạng thái SỬA voucher
  const [editingVoucher, setEditingVoucher] = useState<VoucherDTO | null>(null);
  const [editForm, setEditForm] = useState({
    voucherCode: '',
    discountPercent: 10,
    maxDiscountValue: 500000,
    minValueOfBooking: 1000000,
    startAt: '',
    endAt: '',
    usageLimit: 100,
    status: 'ACTIVE'
  });

  // 2. Quản lý trạng thái THÊM voucher mới
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [createForm, setCreateForm] = useState({
    voucherCode: '',
    discountPercent: 10,
    maxDiscountValue: 500000,
    minValueOfBooking: 1000000,
    startAt: new Date().toISOString().slice(0, 10),
    endAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    usageLimit: 100,
    status: 'ACTIVE'
  });

  // 3. Tải danh sách voucher từ Backend
  const loadVouchers = () => {
    setLoading(true);
    axios.get(`${API_URL}/manager/vouchers`)
      .then(res => {
        setVouchers(Array.isArray(res.data) ? res.data : []);
      })
      .catch(err => {
        console.error('Lỗi tải danh sách voucher:', err);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadVouchers();
  }, []);

  // 4. Xử lý LƯU CẬP NHẬT voucher
  const handleSave = () => {
    if (!editingVoucher) return;
    if (!editForm.voucherCode.trim()) {
      alert('Vui lòng nhập mã voucher!');
      return;
    }
    if (editForm.discountPercent <= 0 || editForm.discountPercent > 100) {
      alert('Mức giảm phải từ 1% đến 100%!');
      return;
    }
    if (!editForm.startAt || !editForm.endAt) {
      alert('Vui lòng chọn ngày bắt đầu và kết thúc!');
      return;
    }

    const payload = {
      ...editingVoucher,
      voucherCode: editForm.voucherCode.trim().toUpperCase(),
      discountPercent: Number(editForm.discountPercent),
      maxDiscountValue: Number(editForm.maxDiscountValue),
      minValueOfBooking: Number(editForm.minValueOfBooking),
      startAt: editForm.startAt.includes('T') ? editForm.startAt : `${editForm.startAt}T00:00:00`,
      endAt: editForm.endAt.includes('T') ? editForm.endAt : `${editForm.endAt}T23:59:59`,
      usageLimit: Number(editForm.usageLimit),
      status: editForm.status
    };

    const voucherId = editingVoucher.id ?? editingVoucher.voucherId;
    axios.put(`${API_URL}/manager/vouchers/${voucherId}`, payload)
      .then(() => {
        alert('Cập nhật voucher thành công!');
        setEditingVoucher(null);
        loadVouchers();
      })
      .catch(err => {
        console.error('Lỗi cập nhật voucher:', err);
        alert(err?.response?.data?.message || 'Cập nhật voucher thất bại. Vui lòng thử lại!');
      });
  };

  // Xóa voucher (xóa hẳn nếu chưa dùng, hoặc vô hiệu hóa nếu đã từng dùng)
  const handleDeleteVoucher = () => {
    if (!editingVoucher) return;
    const voucherId = editingVoucher.id ?? editingVoucher.voucherId;
    if (!window.confirm(`Bạn có chắc muốn xóa / vô hiệu hóa voucher "${editingVoucher.voucherCode}"?`)) {
      return;
    }

    axios.delete(`${API_URL}/manager/vouchers/${voucherId}`)
      .then(res => {
        if (res.data) {
          alert('Đã xóa / vô hiệu hóa voucher!');
          setEditingVoucher(null);
          loadVouchers();
        } else {
          alert('Không tìm thấy voucher cần xử lý.');
        }
      })
      .catch(err => {
        console.error('Lỗi xóa/vô hiệu hóa voucher:', err);
        alert(err?.response?.data?.message || 'Không thể xử lý voucher!');
      });
  };

  // 5. Xử lý THÊM VOUCHER MỚI
  const handleCreate = () => {
    if (!createForm.voucherCode.trim()) {
      alert('Vui lòng nhập mã voucher!');
      return;
    }
    if (createForm.discountPercent <= 0 || createForm.discountPercent > 100) {
      alert('Mức giảm phải từ 1% đến 100%!');
      return;
    }
    if (!createForm.startAt || !createForm.endAt) {
      alert('Vui lòng chọn ngày bắt đầu và kết thúc!');
      return;
    }

    const payload = {
      voucherCode: createForm.voucherCode.trim().toUpperCase(),
      discountPercent: Number(createForm.discountPercent),
      maxDiscountValue: Number(createForm.maxDiscountValue),
      minValueOfBooking: Number(createForm.minValueOfBooking),
      startAt: `${createForm.startAt}T00:00:00`,
      endAt: `${createForm.endAt}T23:59:59`,
      usageLimit: Number(createForm.usageLimit),
      usageCount: 0,
      status: createForm.status
    };

    axios.post(`${API_URL}/manager/vouchers`, payload)
      .then(() => {
        alert('Tạo voucher mới thành công!');
        setIsCreating(false);
        setCreateForm({
          voucherCode: '',
          discountPercent: 10,
          maxDiscountValue: 500000,
          minValueOfBooking: 1000000,
          startAt: new Date().toISOString().slice(0, 10),
          endAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
          usageLimit: 100,
          status: 'ACTIVE'
        });
        loadVouchers();
      })
      .catch(err => {
        console.error('Lỗi tạo voucher:', err);
        alert(err?.response?.data?.message || 'Tạo voucher thất bại. Vui lòng thử lại!');
      });
  };

  // 6. Lọc voucher theo tìm kiếm, trạng thái và thời gian hiệu lực
  const filteredList = vouchers.filter(v => {
    const q = search.toLowerCase().trim();
    const matchCode = (v.voucherCode || '').toLowerCase().includes(q);
    if (q && !matchCode) return false;

    if (statusFilter !== 'ALL' && v.status !== statusFilter) return false;

    const start = (v.startAt || '').slice(0, 10);
    const end = (v.endAt || '').slice(0, 10);
    if (dateFrom && end && end < dateFrom) return false;
    if (dateTo && start && start > dateTo) return false;
    return true;
  });

  // 7. Phân trang
  const paginatedList = filteredList.slice((page - 1) * pageSize, page * pageSize);

  return (
    <ListPage 
      title="Quản lý voucher" 
      subtitle="Quản lý chương trình ưu đãi và điều kiện áp dụng" 
      action="Tạo voucher" 
      onAction={() => setIsCreating(true)}
    >
      <div className="filters">
        <Search 
          value={search}
          onChange={v => { setSearch(v); setPage(1); }}
          placeholder="Tìm mã voucher..."
        />
        <select 
          value={statusFilter} 
          onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, background: '#fff' }}
        >
          <option value="ALL">Tất cả trạng thái</option>
          {statusOptions(VOUCHER_STATUS).map(o => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#fff', border: '1px solid #cbd5e1', borderRadius: 8, padding: '5px 10px' }}>
          <small style={{ color: '#64748b', fontSize: 12 }}>Hiệu lực từ:</small>
          <input
            type="date"
            value={dateFrom}
            onChange={e => { setDateFrom(e.target.value); setPage(1); }}
            style={{ border: 'none', outline: 'none', fontSize: 13 }}
          />
          <small style={{ color: '#64748b', fontSize: 12 }}>đến:</small>
          <input
            type="date"
            value={dateTo}
            onChange={e => { setDateTo(e.target.value); setPage(1); }}
            style={{ border: 'none', outline: 'none', fontSize: 13 }}
          />
          {(dateFrom || dateTo) && (
            <button
              type="button"
              onClick={() => { setDateFrom(''); setDateTo(''); setPage(1); }}
              title="Xóa lọc ngày"
              style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#ef4444', fontWeight: 700 }}
            >
              ✕
            </button>
          )}
        </div>
      </div>

      <div className="card table-card">
        <table>
          <thead>
            <tr>
              <th>Mã voucher</th>
              <th>% Giảm</th>
              <th>Giảm tối đa</th>
              <th>Đơn tối thiểu</th>
              <th>Thời gian hiệu lực</th>
              <th>Lượt dùng</th>
              <th>Trạng thái</th>
              <th/>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: 28, color: '#94a3b8' }}>
                  Đang tải danh sách voucher...
                </td>
              </tr>
            ) : paginatedList.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: 28, color: '#94a3b8' }}>
                  Không tìm thấy voucher nào phù hợp.
                </td>
              </tr>
            ) : (
              paginatedList.map(v => {
                const voucherId = v.id ?? v.voucherId;
                return (
                  <tr key={voucherId}>
                    <td><b>{v.voucherCode}</b></td>
                    <td>
                      <b style={{ color: '#059669', fontSize: 14 }}>{v.discountPercent}%</b>
                    </td>
                    <td>
                      {v.maxDiscountValue ? `${Number(v.maxDiscountValue).toLocaleString('vi-VN')} ₫` : 'Không giới hạn'}
                    </td>
                    <td>
                      {v.minValueOfBooking ? `${Number(v.minValueOfBooking).toLocaleString('vi-VN')} ₫` : '0 ₫'}
                    </td>
                    <td>
                      <small style={{ color: '#475569' }}>
                        {v.startAt ? v.startAt.slice(0, 10) : '—'} → {v.endAt ? v.endAt.slice(0, 10) : '—'}
                      </small>
                    </td>
                    <td>
                      <small style={{ color: '#64748b' }}>
                        {v.usageCount ?? 0} / {v.usageLimit ? v.usageLimit : '∞'}
                      </small>
                    </td>
                    <td>
                      <Badge tone={statusMeta(VOUCHER_STATUS, v.status).tone}>
                        {statusMeta(VOUCHER_STATUS, v.status).label}
                      </Badge>
                    </td>
                    <td>
                      <Button 
                        tone="ghost" 
                        onClick={() => {
                          setEditingVoucher(v);
                          setEditForm({
                            voucherCode: v.voucherCode,
                            discountPercent: v.discountPercent,
                            maxDiscountValue: v.maxDiscountValue ?? 0,
                            minValueOfBooking: v.minValueOfBooking ?? 0,
                            startAt: v.startAt ? v.startAt.slice(0, 10) : '',
                            endAt: v.endAt ? v.endAt.slice(0, 10) : '',
                            usageLimit: v.usageLimit ?? 100,
                            status: v.status || 'ACTIVE'
                          });
                        }}
                      >
                        Chỉnh sửa
                      </Button>
                    </td>
                  </tr>
                );
              })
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

      {/* MODAL 1: TẠO VOUCHER MỚI */}
      {isCreating && (
        <div className="overlay" onMouseDown={e => e.target === e.currentTarget && setIsCreating(false)}>
          <div className="modal">
            <header>
              <div>
                <p>THÊM MỚI</p>
                <h2>Tạo voucher ưu đãi</h2>
              </div>
              <button className="close" onClick={() => setIsCreating(false)}>×</button>
            </header>

            <div className="form-grid">
              <label className="wide">
                Mã voucher *
                <input
                  value={createForm.voucherCode}
                  onChange={e => setCreateForm({ ...createForm, voucherCode: e.target.value.toUpperCase() })}
                  placeholder="VD: SUMMER25, WELCOME10"
                />
              </label>

              <label>
                Mức giảm giá (%) *
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={createForm.discountPercent}
                  onChange={e => setCreateForm({ ...createForm, discountPercent: Number(e.target.value) })}
                  placeholder="VD: 15"
                />
              </label>

              <label>
                Giảm tối đa (VNĐ) *
                <input
                  type="number"
                  value={createForm.maxDiscountValue}
                  onChange={e => setCreateForm({ ...createForm, maxDiscountValue: Number(e.target.value) })}
                  placeholder="VD: 500000"
                />
              </label>

              <label>
                Đơn tối thiểu (VNĐ)
                <input
                  type="number"
                  value={createForm.minValueOfBooking}
                  onChange={e => setCreateForm({ ...createForm, minValueOfBooking: Number(e.target.value) })}
                  placeholder="VD: 1000000"
                />
              </label>

              <label>
                Giới hạn lượt dùng
                <input
                  type="number"
                  value={createForm.usageLimit}
                  onChange={e => setCreateForm({ ...createForm, usageLimit: Number(e.target.value) })}
                  placeholder="VD: 100"
                />
              </label>

              <label>
                Ngày bắt đầu *
                <input
                  type="date"
                  value={createForm.startAt}
                  onChange={e => setCreateForm({ ...createForm, startAt: e.target.value })}
                />
              </label>

              <label>
                Ngày kết thúc *
                <input
                  type="date"
                  value={createForm.endAt}
                  onChange={e => setCreateForm({ ...createForm, endAt: e.target.value })}
                />
              </label>

              <label className="wide">
                Trạng thái
                <select
                  value={createForm.status}
                  onChange={e => setCreateForm({ ...createForm, status: e.target.value })}
                >
                  {statusOptions(VOUCHER_STATUS).filter(o => o.value !== 'EXPIRED').map(o => (
                    <option key={o.value} value={o.value}>{o.label} ({o.value})</option>
                  ))}
                </select>
              </label>
            </div>

            <footer>
              <Button tone="secondary" onClick={() => setIsCreating(false)}>Hủy</Button>
              <Button onClick={handleCreate}>Tạo voucher</Button>
            </footer>
          </div>
        </div>
      )}

      {/* MODAL 2: CẬP NHẬT VOUCHER */}
      {editingVoucher && (
        <div className="overlay" onMouseDown={e => e.target === e.currentTarget && setEditingVoucher(null)}>
          <div className="modal">
            <header>
              <div>
                <p>CẬP NHẬT VOUCHER</p>
                <h2>#{editingVoucher.id ?? editingVoucher.voucherId}: {editingVoucher.voucherCode}</h2>
              </div>
              <button className="close" onClick={() => setEditingVoucher(null)}>×</button>
            </header>

            <div className="form-grid">
              <label className="wide">
                Mã voucher *
                <input
                  value={editForm.voucherCode}
                  onChange={e => setEditForm({ ...editForm, voucherCode: e.target.value.toUpperCase() })}
                />
              </label>

              <label>
                Mức giảm giá (%) *
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={editForm.discountPercent}
                  onChange={e => setEditForm({ ...editForm, discountPercent: Number(e.target.value) })}
                />
              </label>

              <label>
                Giảm tối đa (VNĐ) *
                <input
                  type="number"
                  value={editForm.maxDiscountValue}
                  onChange={e => setEditForm({ ...editForm, maxDiscountValue: Number(e.target.value) })}
                />
              </label>

              <label>
                Đơn tối thiểu (VNĐ)
                <input
                  type="number"
                  value={editForm.minValueOfBooking}
                  onChange={e => setEditForm({ ...editForm, minValueOfBooking: Number(e.target.value) })}
                />
              </label>

              <label>
                Giới hạn lượt dùng
                <input
                  type="number"
                  value={editForm.usageLimit}
                  onChange={e => setEditForm({ ...editForm, usageLimit: Number(e.target.value) })}
                />
              </label>

              <label>
                Ngày bắt đầu *
                <input
                  type="date"
                  value={editForm.startAt}
                  onChange={e => setEditForm({ ...editForm, startAt: e.target.value })}
                />
              </label>

              <label>
                Ngày kết thúc *
                <input
                  type="date"
                  value={editForm.endAt}
                  onChange={e => setEditForm({ ...editForm, endAt: e.target.value })}
                />
              </label>

              <label className="wide">
                Trạng thái
                <select
                  value={editForm.status}
                  onChange={e => setEditForm({ ...editForm, status: e.target.value })}
                >
                  {statusOptions(VOUCHER_STATUS).map(o => (
                    <option key={o.value} value={o.value}>{o.label} ({o.value})</option>
                  ))}
                </select>
              </label>
            </div>

            <footer>
              <Button
                tone="danger"
                onClick={handleDeleteVoucher}
                disabled={editingVoucher.status === 'DISABLED'}
              >
                Vô hiệu hóa
              </Button>
              <div className="spacer" />
              <Button tone="secondary" onClick={() => setEditingVoucher(null)}>Hủy</Button>
              <Button onClick={handleSave}>Lưu thay đổi</Button>
            </footer>
          </div>
        </div>
      )}
    </ListPage>
  );
}
