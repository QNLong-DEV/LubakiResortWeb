import { useEffect, useState } from 'react';
import axios from 'axios';
import { Button, Badge, Search, ListPage, Pagination } from '../components/UI';
import { ServiceDTO } from '../types';
import { SERVICE_STATUS, statusMeta, statusOptions } from '../statuses';

export function ServicesScreen({ openForm }: { openForm?: (title: string) => void }) {
  const [services, setServices] = useState<ServiceDTO[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [page, setPage] = useState<number>(1);
  const pageSize = 5;

  // 1. Quản lý trạng thái SỬA dịch vụ
  const [editingService, setEditingService] = useState<ServiceDTO | null>(null);
  const [editForm, setEditForm] = useState({
    serviceName: '',
    serviceDescription: '',
    servicePrice: 0,
    serviceTypeId: 1,
    status: 'ACTIVE'
  });

  // 2. Quản lý trạng thái THÊM dịch vụ mới
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [createForm, setCreateForm] = useState({
    serviceName: '',
    serviceDescription: '',
    servicePrice: 0,
    serviceTypeId: 1,
    status: 'ACTIVE'
  });

  // 3. Tải danh sách dịch vụ từ Backend
  const loadServices = () => {
    setLoading(true);
    axios.get('http://localhost:8080/api/manager/services')
      .then(res => {
        setServices(Array.isArray(res.data) ? res.data : []);
      })
      .catch(err => {
        console.error('Lỗi tải danh sách dịch vụ:', err);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadServices();
  }, []);

  // 4. Xử lý LƯU CẬP NHẬT dịch vụ
  const handleSave = () => {
    if (!editingService) return;
    if (!editForm.serviceName.trim()) {
      alert('Vui lòng nhập tên dịch vụ!');
      return;
    }

    const payload = {
      serviceName: editForm.serviceName.trim(),
      serviceDescription: editForm.serviceDescription.trim(),
      servicePrice: Number(editForm.servicePrice),
      status: editForm.status,
      serviceType: {
        id: Number(editForm.serviceTypeId)
      }
    };

    axios.put(`http://localhost:8080/api/manager/services/${editingService.serviceId}`, payload)
      .then(() => {
        alert('Cập nhật dịch vụ thành công!');
        setEditingService(null);
        loadServices();
      })
      .catch(err => {
        console.error('Lỗi cập nhật dịch vụ:', err);
        alert('Cập nhật dịch vụ thất bại. Vui lòng thử lại.');
      });
  };

  // 5. Xử lý THÊM DỊCH VỤ MỚI
  const handleCreate = () => {
    if (!createForm.serviceName.trim()) {
      alert('Vui lòng nhập tên dịch vụ!');
      return;
    }
    if (createForm.servicePrice <= 0) {
      alert('Vui lòng nhập đơn giá lớn hơn 0!');
      return;
    }

    const payload = {
      serviceName: createForm.serviceName.trim(),
      serviceDescription: createForm.serviceDescription.trim(),
      servicePrice: Number(createForm.servicePrice),
      status: createForm.status,
      serviceType: {
        id: Number(createForm.serviceTypeId)
      }
    };

    axios.post('http://localhost:8080/api/manager/services', payload)
      .then(() => {
        alert('Thêm dịch vụ mới thành công!');
        setIsCreating(false);
        // Reset form
        setCreateForm({
          serviceName: '',
          serviceDescription: '',
          servicePrice: 0,
          serviceTypeId: 1,
          status: 'ACTIVE'
        });
        loadServices();
      })
      .catch(err => {
        console.error('Lỗi thêm dịch vụ:', err);
        alert('Thêm dịch vụ thất bại. Vui lòng thử lại!');
      });
  };

  // 6. Lọc theo tìm kiếm và trạng thái
  const filteredList = services.filter(s => {
    const q = search.toLowerCase().trim();
    const matchName = (s.serviceName || '').toLowerCase().includes(q);
    const matchCode = `dv-${s.serviceId}`.includes(q) || String(s.serviceId).includes(q);
    const matchType = (s.serviceTypeName || '').toLowerCase().includes(q);
    if (q && !matchName && !matchCode && !matchType) return false;

    if (statusFilter !== 'ALL' && s.status !== statusFilter) return false;
    return true;
  });

  // 7. Phân trang
  const paginatedList = filteredList.slice((page - 1) * pageSize, page * pageSize);

  return (
    <ListPage 
      title="Quản lý dịch vụ" 
      subtitle="Cập nhật dịch vụ bổ sung và đơn giá" 
      action="Thêm dịch vụ" 
      onAction={() => setIsCreating(true)}
    >
      <div className="filters">
        <Search 
          value={search}
          onChange={v => { setSearch(v); setPage(1); }}
          placeholder="Tìm mã hoặc tên dịch vụ..."
        />
        <select 
          value={statusFilter} 
          onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, background: '#fff' }}
        >
          <option value="ALL">Tất cả trạng thái</option>
          {statusOptions(SERVICE_STATUS).map(o => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      <div className="card table-card">
        <table>
          <thead>
            <tr>
              <th>Mã dịch vụ</th>
              <th>Tên dịch vụ</th>
              <th>Nhóm</th>
              <th>Đơn giá</th>
              <th>Mô tả</th>
              <th>Trạng thái</th>
              <th/>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: 28, color: '#94a3b8' }}>
                  Đang tải danh sách dịch vụ...
                </td>
              </tr>
            ) : paginatedList.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: 28, color: '#94a3b8' }}>
                  Không tìm thấy dịch vụ nào phù hợp.
                </td>
              </tr>
            ) : (
              paginatedList.map(s => (
                <tr key={s.serviceId}>
                  <td><b>DV-{s.serviceId}</b></td>
                  <td><b>{s.serviceName}</b></td>
                  <td>{s.serviceTypeName || 'Tiện ích'}</td>
                  <td>
                    <b style={{ color: '#059669' }}>
                      {Number(s.servicePrice || 0).toLocaleString('vi-VN')} ₫
                    </b>
                  </td> 
                  <td>
                    <small style={{ color: '#64748b' }}>
                      {s.serviceDescription || '—'}
                    </small>
                  </td>
                  <td>
                    <Badge tone={statusMeta(SERVICE_STATUS, s.status).tone}>
                      {statusMeta(SERVICE_STATUS, s.status).label}
                    </Badge>
                  </td>
                  <td>
                    <Button 
                      tone="ghost" 
                      onClick={() => {
                        setEditingService(s);
                        setEditForm({
                          serviceName: s.serviceName,
                          serviceDescription: s.serviceDescription || '',
                          servicePrice: s.servicePrice,
                          serviceTypeId: s.serviceTypeId ?? 1,
                          status: s.status
                        });
                      }}
                    >
                      Chỉnh sửa
                    </Button>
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

      {/* MODAL 1: THÊM DỊCH VỤ MỚI */}
      {isCreating && (
        <div className="overlay" onMouseDown={e => e.target === e.currentTarget && setIsCreating(false)}>
          <div className="modal">
            <header>
              <div>
                <p>THÊM MỚI</p>
                <h2>Thêm dịch vụ mới</h2>
              </div>
              <button className="close" onClick={() => setIsCreating(false)}>×</button>
            </header>

            <div className="form-grid">
              <label className="wide">
                Tên dịch vụ *
                <input
                  value={createForm.serviceName}
                  onChange={e => setCreateForm({ ...createForm, serviceName: e.target.value })}
                  placeholder="VD: Thuê cano lặn ngắm san hô"
                />
              </label>
                
              <label>
                Loại dịch vụ (ServiceTypeName) *
                <select
                  value={createForm.serviceTypeId}
                  onChange={e => setCreateForm({ ...createForm, serviceTypeId: Number(e.target.value) })}
                >
                  <option value={1}>SPA</option>
                  <option value={2}>FOOD (Ẩm thực)</option>
                  <option value={3}>LAUNDRY (Giặt ủi)</option>
                  <option value={4}>RECREATION (Giải trí)</option>
                </select>
              </label>

              <label>
                Đơn giá (VNĐ) *
                <input
                  type="number"
                  value={createForm.servicePrice || ''}
                  onChange={e => setCreateForm({ ...createForm, servicePrice: Number(e.target.value) })}
                  placeholder="VD: 350000"
                />
              </label>
                  
              <label>
                Trạng thái
                <select
                  value={createForm.status}
                  onChange={e => setCreateForm({ ...createForm, status: e.target.value })}
                >
                  {statusOptions(SERVICE_STATUS).map(o => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </label>

              <label className="wide">
                Mô tả dịch vụ
                <textarea
                  value={createForm.serviceDescription}
                  onChange={e => setCreateForm({ ...createForm, serviceDescription: e.target.value })}
                  placeholder="Mô tả chi tiết về dịch vụ..."
                />
              </label>
            </div>

            <footer>
              <Button tone="secondary" onClick={() => setIsCreating(false)}>Hủy</Button>
              <Button onClick={handleCreate}>Tạo dịch vụ</Button>
            </footer>
          </div>
        </div>
      )}

      {/* MODAL 2: CẬP NHẬT DỊCH VỤ HIỆN CÓ */}
      {editingService && (
        <div className="overlay" onMouseDown={e => e.target === e.currentTarget && setEditingService(null)}>
          <div className="modal">
            <header>
              <div>
                <p>CẬP NHẬT DỊCH VỤ</p>
                <h2>DV-{editingService.serviceId}: {editingService.serviceName}</h2>
              </div>
              <button className="close" onClick={() => setEditingService(null)}>×</button>
            </header>

            <div className="form-grid">
              <label className="wide">
                Tên dịch vụ *
                <input
                  value={editForm.serviceName}
                  onChange={e => setEditForm({ ...editForm, serviceName: e.target.value })}
                />
              </label>
                
              <label>
                Loại dịch vụ (ServiceTypeName) *
                <select
                  value={editForm.serviceTypeId}
                  onChange={e => setEditForm({ ...editForm, serviceTypeId: Number(e.target.value) })}
                >
                  <option value={1}>SPA</option>
                  <option value={2}>FOOD (Ẩm thực)</option>
                  <option value={3}>LAUNDRY (Giặt ủi)</option>
                  <option value={4}>RECREATION (Giải trí)</option>
                </select>
              </label>

              <label>
                Đơn giá (VNĐ) *
                <input
                  type="number"
                  value={editForm.servicePrice}
                  onChange={e => setEditForm({ ...editForm, servicePrice: Number(e.target.value) })}
                />
              </label>
                  
              <label>
                Trạng thái
                <select
                  value={editForm.status}
                  onChange={e => setEditForm({ ...editForm, status: e.target.value })}
                >
                  {statusOptions(SERVICE_STATUS).map(o => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </label>

              <label className="wide">
                Mô tả dịch vụ
                <textarea
                  value={editForm.serviceDescription}
                  onChange={e => setEditForm({ ...editForm, serviceDescription: e.target.value })}
                />
              </label>
            </div>

            <footer>
              <Button tone="secondary" onClick={() => setEditingService(null)}>Hủy</Button>
              <Button onClick={handleSave}>Lưu thay đổi</Button>
            </footer>
          </div>
        </div>
      )}
    </ListPage>
  );
}
