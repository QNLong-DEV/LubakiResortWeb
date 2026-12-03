import { useEffect, useState, type ChangeEvent, type Dispatch, type SetStateAction } from 'react';
import axios from 'axios';
import { Button, Badge, Search, ListPage, Pagination } from '../components/UI';
import { ServiceDTO } from '../types';
import { SERVICE_STATUS, statusMeta, statusOptions } from '../statuses';
import { API_URL as BASE_API_URL, getErrorMessage, removeAccents, resolveAssetUrl } from '../utils/managerAuth';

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
  imgUrl: string;
  servicePrice: number;
  serviceTypeId: number;
  status: ServiceStatusCode;
}

const EMPTY_FORM: ServiceFormData = {
  serviceName: '',
  serviceDescription: '',
  imgUrl: '',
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
  uploadingImg,
  onUploadImage,
  onChange,
}: {
  form: ServiceFormData;
  serviceTypes: { id: number; name: string }[];
  uploadingImg: boolean;
  onUploadImage: (e: ChangeEvent<HTMLInputElement>) => void;
  onChange: (next: ServiceFormData) => void;
}) {
  const previewUrl = resolveAssetUrl(form.imgUrl.trim());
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
        Hình ảnh dịch vụ (URL hoặc tải file JPG/PNG/WEBP ≤ 2MB)
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input
            type="text"
            value={form.imgUrl}
            onChange={e => onChange({ ...form, imgUrl: e.target.value })}
            placeholder="Dán link ảnh hoặc chọn file từ máy..."
            style={{ flex: 1 }}
          />
          <label
            style={{
              padding: '8px 12px',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              background: '#f8fafc',
              fontSize: 12.5,
              cursor: uploadingImg ? 'not-allowed' : 'pointer',
              whiteSpace: 'nowrap',
              margin: 0,
            }}
          >
            {uploadingImg ? 'Đang tải...' : 'Tải ảnh từ máy'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={onUploadImage}
              disabled={uploadingImg}
              hidden
            />
          </label>
          {form.imgUrl.trim() && (
            <button
              type="button"
              onClick={() => onChange({ ...form, imgUrl: '' })}
              style={{
                padding: '8px 10px',
                borderRadius: 8,
                border: '1px solid #fecaca',
                background: '#fef2f2',
                color: '#b91c1c',
                fontSize: 12,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              Xóa ảnh
            </button>
          )}
        </div>
      </label>

      {previewUrl && (
        <div
          className="wide"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: 8,
            padding: 10,
          }}
        >
          <img
            src={previewUrl}
            alt="Ảnh dịch vụ"
            style={{ width: 88, height: 60, borderRadius: 6, objectFit: 'cover', border: '1px solid #cbd5e1' }}
          />
          <small style={{ color: '#475569' }}>Xem trước ảnh dịch vụ hiển thị</small>
        </div>
      )}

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
  const [uploadingImg, setUploadingImg] = useState<boolean>(false);

  const handleUploadImage = async (
    e: ChangeEvent<HTMLInputElement>,
    setForm: Dispatch<SetStateAction<ServiceFormData>>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingImg(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await axios.post<{ imgUrl: string }>(`${API_URL}/upload-image`, formData);
      if (res.data?.imgUrl) {
        setForm(prev => ({ ...prev, imgUrl: res.data.imgUrl }));
        notify('Đã tải ảnh dịch vụ lên máy chủ.');
      }
    } catch (err) {
      notify(getErrorMessage(err, 'Không thể tải ảnh dịch vụ lên.'));
    } finally {
      setUploadingImg(false);
    }
  };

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
      imgUrl: form.imgUrl.trim(),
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
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      {s.imgUrl && (
                        <img
                          src={resolveAssetUrl(s.imgUrl)}
                          alt={s.serviceName}
                          style={{ width: 44, height: 32, borderRadius: 6, objectFit: 'cover', border: '1px solid #e2e8f0', flexShrink: 0 }}
                        />
                      )}
                      <b>{s.serviceName}</b>
                    </div>
                  </td>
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
                          imgUrl: s.imgUrl || '',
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

            <ServiceFormFields
              form={createForm}
              serviceTypes={serviceTypes}
              uploadingImg={uploadingImg}
              onUploadImage={e => handleUploadImage(e, setCreateForm)}
              onChange={setCreateForm}
            />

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
              <Button onClick={handleCreate} disabled={uploadingImg}>Tạo dịch vụ</Button>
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

            <ServiceFormFields
              form={editForm}
              serviceTypes={serviceTypes}
              uploadingImg={uploadingImg}
              onUploadImage={e => handleUploadImage(e, setEditForm)}
              onChange={setEditForm}
            />

            <footer>
              <Button
                tone="danger"
                onClick={handleDelete}
                disabled={saving || uploadingImg}
              >
                Xóa Dịch vụ
              </Button>
              <div className="spacer" />
              <Button tone="secondary" onClick={() => setEditingService(null)} disabled={saving}>Hủy</Button>
              <Button onClick={handleSave} disabled={saving || uploadingImg}>
                {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
              </Button>
            </footer>
          </div>
        </div>
      )}
    </ListPage>
  );
}
