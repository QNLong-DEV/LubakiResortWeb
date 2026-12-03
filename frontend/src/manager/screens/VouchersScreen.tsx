import { useEffect, useState } from 'react';
import axios from 'axios';
import { Button, Badge, Search, ListPage, Pagination } from '../components/UI';
import { VoucherDTO } from '../types';
import { VOUCHER_STATUS, statusMeta, statusOptions } from '../statuses';
import { API_URL, removeAccents, toLocalDateString } from '../utils/managerAuth';

export function VouchersScreen({ toast }: { toast?: (msg: string) => void }) {
  const notify = toast || ((msg: string) => alert(msg));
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
    maxDiscountValue: '' as number | '',
    minValueOfBooking: 0,
    startAt: '',
    endAt: '',
    usageLimit: '' as number | '',
    status: 'ACTIVE'
  });

  const isUsedVoucher = (v: VoucherDTO | null) => Boolean(v?.used) || (v?.usageCount ?? 0) > 0;

  // Kiểm tra thời gian hiệu lực phải khớp với trạng thái voucher
  const validateVoucherDates = (status: string, startAtStr: string, endAtStr: string): string | null => {
    const start = new Date(startAtStr);
    const end = new Date(endAtStr);
    if (end < start) {
      return 'Ngày kết thúc phải sau hoặc bằng ngày bắt đầu!';
    }
    const now = new Date();
    if (status === 'UPCOMING' && start <= now) {
      return 'Trạng thái "Sắp diễn ra" chỉ hợp lệ khi thời gian bắt đầu ở tương lai!';
    }
    if (status === 'ACTIVE' && (now < start || now > end)) {
      return 'Trạng thái "Đang hoạt động" chỉ hợp lệ khi hiện tại nằm trong khoảng hiệu lực (Bắt đầu <= Hiện tại <= Kết thúc)!';
    }
    if (status === 'EXPIRED' && now <= end) {
      return 'Trạng thái "Hết hạn" chỉ hợp lệ khi đã qua thời gian kết thúc!';
    }
    return null;
  };

  // 2. Quản lý trạng thái THÊM voucher mới
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [createForm, setCreateForm] = useState({
    voucherCode: '',
    discountPercent: 10,
    maxDiscountValue: 500000 as number | '',
    minValueOfBooking: 1000000,
    startAt: toLocalDateString(),
    endAt: toLocalDateString(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)),
    usageLimit: 100 as number | '',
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
    const voucherId = editingVoucher.id ?? editingVoucher.voucherId;
    const used = isUsedVoucher(editingVoucher);

    // Voucher đã sử dụng chỉ cho đổi trạng thái, không gửi lại thông số tránh lệch giờ dẫn tới lỗi 409
    if (used) {
      const dateErr = validateVoucherDates(editForm.status, editingVoucher.startAt, editingVoucher.endAt);
      if (dateErr) {
        notify(dateErr);
        return;
      }
      axios.put(`${API_URL}/manager/vouchers/${voucherId}`, { status: editForm.status })
        .then(() => {
          notify('Cập nhật trạng thái voucher thành công!');
          setEditingVoucher(null);
          loadVouchers();
        })
        .catch(err => {
          console.error('Lỗi cập nhật voucher:', err);
          notify(err?.response?.data?.message || 'Cập nhật voucher thất bại. Vui lòng thử lại!');
        });
      return;
    }

    if (!editForm.voucherCode.trim()) {
      notify('Vui lòng nhập mã voucher!');
      return;
    }
    if (editForm.discountPercent <= 0 || editForm.discountPercent > 100) {
      notify('Mức giảm phải từ 1% đến 100%!');
      return;
    }
    if (editForm.maxDiscountValue !== '' && Number(editForm.maxDiscountValue) < 0) {
      notify('Mức giảm tối đa không được là số âm!');
      return;
    }
    if (Number(editForm.minValueOfBooking) < 0) {
      notify('Giá trị đơn tối thiểu không được là số âm!');
      return;
    }
    if (editForm.usageLimit !== '' && Number(editForm.usageLimit) <= 0) {
      notify('Giới hạn lượt dùng phải lớn hơn 0!');
      return;
    }
    if (!editForm.startAt || !editForm.endAt) {
      notify('Vui lòng chọn ngày bắt đầu và kết thúc!');
      return;
    }

    // Giữ nguyên giờ gốc nếu người dùng không đổi ngày
    const startAt = editingVoucher.startAt?.slice(0, 10) === editForm.startAt
      ? editingVoucher.startAt
      : `${editForm.startAt}T00:00:00`;
    const endAt = editingVoucher.endAt?.slice(0, 10) === editForm.endAt
      ? editingVoucher.endAt
      : `${editForm.endAt}T23:59:59`;

    const dateErr = validateVoucherDates(editForm.status, startAt, endAt);
    if (dateErr) {
      notify(dateErr);
      return;
    }

    const payload = {
      voucherCode: editForm.voucherCode.trim().toUpperCase(),
      discountPercent: Number(editForm.discountPercent),
      maxDiscountValue: editForm.maxDiscountValue === '' ? null : Number(editForm.maxDiscountValue),
      minValueOfBooking: Number(editForm.minValueOfBooking || 0),
      startAt,
      endAt,
      usageLimit: editForm.usageLimit === '' ? null : Number(editForm.usageLimit),
      status: editForm.status
    };

    axios.put(`${API_URL}/manager/vouchers/${voucherId}`, payload)
      .then(() => {
        notify('Cập nhật voucher thành công!');
        setEditingVoucher(null);
        loadVouchers();
      })
      .catch(err => {
        console.error('Lỗi cập nhật voucher:', err);
        notify(err?.response?.data?.message || 'Cập nhật voucher thất bại. Vui lòng thử lại!');
      });
  };

  // Xóa voucher (xóa hẳn nếu chưa dùng, ngược lại vô hiệu hóa)
  const handleDeleteVoucher = () => {
    if (!editingVoucher) return;
    const voucherId = editingVoucher.id ?? editingVoucher.voucherId;
    const used = isUsedVoucher(editingVoucher);
    const confirmText = used
      ? `Bạn có chắc muốn vô hiệu hóa voucher "${editingVoucher.voucherCode}"?`
      : `Voucher chưa từng sử dụng. Bạn có chắc muốn xóa vĩnh viễn "${editingVoucher.voucherCode}"?`;

    if (!window.confirm(confirmText)) {
      return;
    }

    axios.delete(`${API_URL}/manager/vouchers/${voucherId}`)
      .then(res => {
        if (res.data) {
          notify(used ? 'Đã vô hiệu hóa voucher!' : 'Đã xóa hoặc vô hiệu hóa voucher!');
          setEditingVoucher(null);
          loadVouchers();
        } else {
          notify('Không tìm thấy voucher cần xử lý.');
        }
      })
      .catch(err => {
        console.error('Lỗi xóa/vô hiệu hóa voucher:', err);
        notify(err?.response?.data?.message || 'Không thể xử lý voucher!');
      });
  };

  // 5. Xử lý THÊM VOUCHER MỚI
  const handleCreate = () => {
    if (!createForm.voucherCode.trim()) {
      notify('Vui lòng nhập mã voucher!');
      return;
    }
    if (createForm.discountPercent <= 0 || createForm.discountPercent > 100) {
      notify('Mức giảm phải từ 1% đến 100%!');
      return;
    }
    if (createForm.maxDiscountValue !== '' && Number(createForm.maxDiscountValue) < 0) {
      notify('Mức giảm tối đa không được là số âm!');
      return;
    }
    if (Number(createForm.minValueOfBooking) < 0) {
      notify('Giá trị đơn tối thiểu không được là số âm!');
      return;
    }
    if (createForm.usageLimit !== '' && Number(createForm.usageLimit) <= 0) {
      notify('Giới hạn lượt dùng phải lớn hơn 0!');
      return;
    }
    if (!createForm.startAt || !createForm.endAt) {
      notify('Vui lòng chọn ngày bắt đầu và kết thúc!');
      return;
    }

    const startAt = `${createForm.startAt}T00:00:00`;
    const endAt = `${createForm.endAt}T23:59:59`;
    const dateErr = validateVoucherDates(createForm.status, startAt, endAt);
    if (dateErr) {
      notify(dateErr);
      return;
    }

    const payload = {
      voucherCode: createForm.voucherCode.trim().toUpperCase(),
      discountPercent: Number(createForm.discountPercent),
      maxDiscountValue: createForm.maxDiscountValue === '' ? null : Number(createForm.maxDiscountValue),
      minValueOfBooking: Number(createForm.minValueOfBooking || 0),
      startAt,
      endAt,
      usageLimit: createForm.usageLimit === '' ? null : Number(createForm.usageLimit),
      usageCount: 0,
      status: createForm.status
    };

    axios.post(`${API_URL}/manager/vouchers`, payload)
      .then(() => {
        notify('Tạo voucher mới thành công!');
        setIsCreating(false);
        setCreateForm({
          voucherCode: '',
          discountPercent: 10,
          maxDiscountValue: 500000,
          minValueOfBooking: 1000000,
          startAt: toLocalDateString(),
          endAt: toLocalDateString(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)),
          usageLimit: 100,
          status: 'ACTIVE'
        });
        loadVouchers();
      })
      .catch(err => {
        console.error('Lỗi tạo voucher:', err);
        notify(err?.response?.data?.message || 'Tạo voucher thất bại. Vui lòng thử lại!');
      });
  };

  // 6. Lọc voucher theo tìm kiếm, trạng thái và thời gian hiệu lực
  const filteredList = vouchers.filter(v => {
    const q = removeAccents(search);
    if (q) {
      const target = removeAccents(`${v.voucherCode || ''} ${v.discountPercent ?? ''}%`);
      if (!target.includes(q)) return false;
    }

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
      <div className="overview-strip">
        <div><b>{vouchers.length}</b><span>Tổng số voucher</span></div>
        <div><b>{vouchers.filter(v => v.status === 'ACTIVE').length}</b><span>Đang hoạt động</span></div>
        <div><b>{vouchers.filter(v => v.status === 'UPCOMING').length}</b><span>Sắp diễn ra</span></div>
        <div><b>{vouchers.filter(v => v.status === 'EXPIRED' || v.status === 'DISABLED').length}</b><span>Hết hạn / Vô hiệu hóa</span></div>
      </div>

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
                            maxDiscountValue: v.maxDiscountValue ?? '',
                            minValueOfBooking: v.minValueOfBooking ?? 0,
                            startAt: v.startAt ? v.startAt.slice(0, 10) : '',
                            endAt: v.endAt ? v.endAt.slice(0, 10) : '',
                            usageLimit: v.usageLimit ?? '',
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
                Giảm tối đa (VNĐ)
                <input
                  type="number"
                  min={0}
                  value={createForm.maxDiscountValue}
                  onChange={e => setCreateForm({ ...createForm, maxDiscountValue: e.target.value === '' ? '' : Number(e.target.value) })}
                  placeholder="Để trống nếu không giới hạn"
                />
              </label>

              <label>
                Đơn tối thiểu (VNĐ)
                <input
                  type="number"
                  min={0}
                  value={createForm.minValueOfBooking}
                  onChange={e => setCreateForm({ ...createForm, minValueOfBooking: Number(e.target.value) })}
                  placeholder="VD: 1000000"
                />
              </label>

              <label>
                Giới hạn lượt dùng
                <input
                  type="number"
                  min={1}
                  value={createForm.usageLimit}
                  onChange={e => setCreateForm({ ...createForm, usageLimit: e.target.value === '' ? '' : Number(e.target.value) })}
                  placeholder="Để trống nếu không giới hạn"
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
      {editingVoucher && (() => {
        const locked = isUsedVoucher(editingVoucher);
        return (
          <div className="overlay" onMouseDown={e => e.target === e.currentTarget && setEditingVoucher(null)}>
            <div className="modal">
              <header>
                <div>
                  <p>CẬP NHẬT VOUCHER</p>
                  <h2>#{editingVoucher.id ?? editingVoucher.voucherId}: {editingVoucher.voucherCode}</h2>
                </div>
                <button className="close" onClick={() => setEditingVoucher(null)}>×</button>
              </header>

              {locked && (
                <div style={{
                  margin: '16px 24px 0',
                  padding: '10px 14px',
                  backgroundColor: '#fef3c7',
                  color: '#92400e',
                  borderRadius: 8,
                  fontSize: 13
                }}>
                  Voucher đã có <b>{editingVoucher.usageCount}</b> lượt sử dụng — chỉ có thể thay đổi trạng thái hoặc vô hiệu hóa.
                </div>
              )}

              <div className="form-grid">
                <label className="wide">
                  Mã voucher *
                  <input
                    disabled={locked}
                    value={editForm.voucherCode}
                    onChange={e => setEditForm({ ...editForm, voucherCode: e.target.value.toUpperCase() })}
                  />
                </label>

                <label>
                  Mức giảm giá (%) *
                  <input
                    disabled={locked}
                    type="number"
                    min="1"
                    max="100"
                    value={editForm.discountPercent}
                    onChange={e => setEditForm({ ...editForm, discountPercent: Number(e.target.value) })}
                  />
                </label>

                <label>
                  Giảm tối đa (VNĐ)
                  <input
                    disabled={locked}
                    type="number"
                    min={0}
                    placeholder="Để trống nếu không giới hạn"
                    value={editForm.maxDiscountValue}
                    onChange={e => setEditForm({ ...editForm, maxDiscountValue: e.target.value === '' ? '' : Number(e.target.value) })}
                  />
                </label>

                <label>
                  Đơn tối thiểu (VNĐ)
                  <input
                    disabled={locked}
                    type="number"
                    min={0}
                    value={editForm.minValueOfBooking}
                    onChange={e => setEditForm({ ...editForm, minValueOfBooking: Number(e.target.value) })}
                  />
                </label>

                <label>
                  Giới hạn lượt dùng
                  <input
                    disabled={locked}
                    type="number"
                    min={1}
                    placeholder="Để trống nếu không giới hạn"
                    value={editForm.usageLimit}
                    onChange={e => setEditForm({ ...editForm, usageLimit: e.target.value === '' ? '' : Number(e.target.value) })}
                  />
                </label>

                <label>
                  Ngày bắt đầu *
                  <input
                    disabled={locked}
                    type="date"
                    value={editForm.startAt}
                    onChange={e => setEditForm({ ...editForm, startAt: e.target.value })}
                  />
                </label>

                <label>
                  Ngày kết thúc *
                  <input
                    disabled={locked}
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
                  disabled={locked && editingVoucher.status === 'DISABLED'}
                >
                  {locked ? 'Vô hiệu hóa' : 'Xóa voucher'}
                </Button>
                <div className="spacer" />
                <Button tone="secondary" onClick={() => setEditingVoucher(null)}>Hủy</Button>
                <Button onClick={handleSave}>Lưu thay đổi</Button>
              </footer>
            </div>
          </div>
        );
      })()}
    </ListPage>
  );
}
