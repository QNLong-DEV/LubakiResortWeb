import { useEffect, useState } from 'react';
import axios from 'axios';
import { Button, Badge, Search, ListPage, Pagination } from '../components/UI';
import { ServiceDTO } from '../types';
import { SERVICE_STATUS, statusMeta, statusOptions } from '../statuses';
import { API_URL as BASE_API_URL, getErrorMessage, removeAccents } from '../utils/managerAuth';

const API_URL = `${BASE_API_URL}/manager/services`;

// Danh sách nhóm dịch vụ dự phòng nếu chưa tải được từ API
const DEFAULT_SERVICE_TYPES = [
  { id: 1, name: 'Spa & Massage' },
  { id: 2, name: 'Ẩm thực & Đồ uống' },
  { id: 3, name: 'Giặt ủi' },
  { id: 4, name: 'Thể thao & Giải trí' },
  { id: 5, name: 'Đưa đón & Di chuyển' },
  { id: 6, name: 'Tour & Trải nghiệm' },
];

type ServiceStatusCode = 'ACTIVE' | 'OUT_OF_SERVICE' | 'INACTIVE';

interface ServiceFormData {
  serviceName: string;
  serviceDescription: string;
  servicePrice: number;
  serviceTypeId: number;
  status: ServiceStatusCode;
}

const EMPTY_FORM: ServiceFormData = {
  serviceName: '',
  serviceDescription: '',
  servicePrice: 0,
  serviceTypeId: 1,
  status: 'ACTIVE',
};

// Đảm bảo status luôn là mã enum backend hiểu (ACTIVE / OUT_OF_SERVICE / INACTIVE), không bao giờ gửi nhãn tiếng Việt
function normalizeServiceStatus(status?: string | null): ServiceStatusCode {
  if (status === 'OUT_OF_SERVICE' || status === 'Ngừng phục vụ') return 'OUT_OF_SERVICE';
  if (status === 'INACTIVE' || status === 'Tạm ngưng') return 'INACTIVE';
  return 'ACTIVE';
}

function ServiceFormFields({
  form,
  serviceTypes,
  onChange,
}: {
  form: ServiceFormData;
  serviceTypes: { id: number; name: string }[];
  onChange: (next: ServiceFormData) => void;
}) {
  return (
    <div className="form-grid">
      <label className="wide">
        Tên dịch vụ *
        <input
          value={form.serviceName}
          onChange={e => onChange({ ...form, serviceName: e.target.value })}
          placeholder="VD: Thuê cano lặn ngắm san hô"
        />
      </label>

      <label>
        Loại dịch vụ *
        <select
          value={form.serviceTypeId}
          onChange={e => onChange({ ...form, serviceTypeId: Number(e.target.value) })}
        >
          {serviceTypes.map(t => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>
      </label>

      <label>
        Đơn giá (VNĐ) *
        <input
          type="number"
          min={0}
          value={form.servicePrice || ''}
          onChange={e => onChange({ ...form, servicePrice: Number(e.target.value) })}
          placeholder="VD: 350000"
        />
      </label>

            <label>
        Trạng thái
        <select
          value={form.status}
          onChange={e => onChange({ ...form, status: normalizeServiceStatus(e.target.value) })}
        >
          <option value="ACTIVE">Đang hoạt động</option>
          <option value="OUT_OF_SERVICE">Ngừng phục vụ</option>
          <option value="INACTIVE">Tạm ngưng</option>
        </select>
      </label>

      <label className="wide">
        Mô tả dịch vụ
        <textarea
          value={form.serviceDescription}
          onChange={e => onChange({ ...form, serviceDescription: e.target.value })}
          placeholder="Mô tả chi tiết về dịch vụ..."
        />
      </label>
    </div>
  );
}

export function ServicesScreen({ toast }: { toast?: (msg: string) => void }) {
  const notify = toast || ((msg: string) => alert(msg));
  const [services, setServices] = useState<ServiceDTO[]>([]);
  const [serviceTypes, setServiceTypes] = useState<{ id: number; name: string }[]>(DEFAULT_SERVICE_TYPES);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [page, setPage] = useState<number>(1);
  const pageSize = 5;

  // 1. Quản lý trạng thái SỬA dịch vụ
  const [editingService, setEditingService] = useState<ServiceDTO | null>(null);
  const [saving, setSaving] = useState<boolean>(false);
  const [editForm, setEditForm] = useState<ServiceFormData>(EMPTY_FORM);

  // 2. Quản lý trạng thái THÊM dịch vụ mới
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [createForm, setCreateForm] = useState<ServiceFormData>(EMPTY_FORM);

  // 3. Tải danh sách dịch vụ từ Backend
  const loadServices = () => {
    setLoading(true);
    axios.get(API_URL)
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
    axios.get(`${API_URL}/types`)
      .then(res => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setServiceTypes(res.data.map((t: any) => ({
            id: Number(t.id ?? t.serviceTypeID),
            name: String(t.serviceTypeName ?? t.name ?? ''),
          })));
        }
      })
      .catch(() => {});
  }, []);

  // Kiểm tra dữ liệu hợp lệ và tạo payload gửi xuống Backend
  const buildPayload = (form: ServiceFormData) => {
    if (!form.serviceName.trim()) {
      notify('Vui lòng nhập tên dịch vụ!');
      return null;
    }
    if (form.servicePrice <= 0 || Number.isNaN(form.servicePrice)) {
      notify('Vui lòng nhập đơn giá lớn hơn 0!');
      return null;
    }
    return {
      serviceName: form.serviceName.trim(),
      serviceDescription: form.serviceDescription.trim(),
      servicePrice: Number(form.servicePrice),
      status: normalizeServiceStatus(form.status),
      serviceType: {
        id: Number(form.serviceTypeId),
      },
    };
  };

  // 4. Xử lý LƯU CẬP NHẬT dịch vụ
  const handleSave = () => {
    if (!editingService) return;
    const payload = buildPayload(editForm);
    if (!payload) return;

    setSaving(true);
    axios.put(`${API_URL}/${editingService.serviceId}`, payload)
      .then(res => {
        if (!res.data) {
          notify('Không tìm thấy dịch vụ cần cập nhật!');
          return;
        }
        notify('Cập nhật dịch vụ thành công!');
        setEditingService(null);
        loadServices();
      })
      .catch(err => {
        console.error('Lỗi cập nhật dịch vụ:', err);
        notify(getErrorMessage(err, 'Cập nhật dịch vụ thất bại. Vui lòng thử lại.'));
      })
      .finally(() => setSaving(false));
  };

  // 5. Xử lý XÓA dịch vụ (chuyển trạng thái sang INACTIVE)
  const handleDelete = () => {
    if (!editingService) return;
    if (!window.confirm(`Bạn có chắc muốn xóa dịch vụ "${editingService.serviceName}" không?`)) {
      return;
    }

    axios.put(`${API_URL}/${editingService.serviceId}/inactive`)
      .then(res => {
        if (res.data) {
          notify('Xóa dịch vụ thành công!');
          setEditingService(null);
          loadServices();
        } else {
          notify('Không thể xóa dịch vụ (dịch vụ không tồn tại hoặc đã tạm ngưng).');
        }
      })
      .catch(err => {
        console.error('Lỗi xóa dịch vụ:', err);
        const msg = err?.response?.data?.message || 'Xóa dịch vụ thất bại. Vui lòng thử lại.';
        notify(msg);
      });
  };

  // 6. Xử lý THÊM DỊCH VỤ MỚI
  const handleCreate = () => {
    const payload = buildPayload(createForm);
    if (!payload) return;

    axios.post(API_URL, payload)
      .then(() => {
        notify('Thêm dịch vụ mới thành công!');
        setIsCreating(false);
        setCreateForm(EMPTY_FORM);
        loadServices();
      })
      .catch(err => {
        console.error('Lỗi thêm dịch vụ:', err);
        notify(getErrorMessage(err, 'Thêm dịch vụ thất bại. Vui lòng thử lại!'));
      });
  };

  // 6. Lọc theo tìm kiếm (không phân biệt dấu) và trạng thái
  const filteredList = services.filter(s => {
    const q = removeAccents(search);
    if (q) {
      const target = removeAccents(`dv-${s.serviceId} ${s.serviceId} ${s.serviceName || ''} ${s.serviceTypeName || ''}`);
      if (!target.includes(q)) return false;
    }

    if (typeFilter !== 'ALL' && String(s.serviceTypeId ?? '') !== typeFilter) return false;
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
          value={typeFilter}
          onChange={e => { setTypeFilter(e.target.value); setPage(1); }}
          style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, background: '#fff' }}
        >
          <option value="ALL">Tất cả nhóm dịch vụ</option>
          {serviceTypes.map(t => (
            <option key={t.id} value={String(t.id)}>{t.name}</option>
          ))}
        </select>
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
                          serviceName: s.serviceName || '',
                          serviceDescription: s.serviceDescription || '',
                          servicePrice: s.servicePrice ?? 0,
                          serviceTypeId: s.serviceTypeId ?? 1,
                          status: normalizeServiceStatus(s.status)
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

            <ServiceFormFields form={createForm} serviceTypes={serviceTypes} onChange={setCreateForm} />

            <footer>
              <Button
                tone="secondary"
                onClick={() => {
                  setCreateForm(EMPTY_FORM);
                  setIsCreating(false);
                }}
              >
                Hủy
              </Button>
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

            <ServiceFormFields form={editForm} serviceTypes={serviceTypes} onChange={setEditForm} />

            <footer>
              <Button
                tone="danger"
                onClick={handleDelete}
                disabled={saving}
              >
                Xóa Dịch vụ
              </Button>
              <div className="spacer" />
              <Button tone="secondary" onClick={() => setEditingService(null)} disabled={saving}>Hủy</Button>
              <Button onClick={handleSave} disabled={saving}>
                {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
              </Button>
            </footer>
          </div>
        </div>
      )}
    </ListPage>
  );
}
