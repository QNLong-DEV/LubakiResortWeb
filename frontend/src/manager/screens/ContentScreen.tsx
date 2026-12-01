import { useEffect, useState } from 'react';
import axios from 'axios';
import { Badge, Button, ListPage } from '../components/UI';
import { API_URL, getErrorMessage } from '../utils/managerAuth';
import { resolveRoomImageUrl } from './RoomsScreen';
import { VoucherDTO } from '../types';

interface BannerItem {
  id: number;
  imgUrl: string;
  voucherId?: number;
  voucherCode?: string;
  discountPercent?: number;
}

interface ZoneImageItem {
  id: number;
  imgUrl: string;
}

interface ZoneItem {
  id: number;
  zoneName: string;
  zoneDescription?: string | null;
  status: 'ACTIVE' | 'INACTIVE' | string;
  badge?: string | null;
  subtitle?: string | null;
  serviceHours?: string | null;
  capacityInfo?: string | null;
  galleryCaption?: string | null;
  images: ZoneImageItem[];
  amenities: string[];
}

export function ContentScreen({ toast }: { toast: (msg: string) => void }) {
  const [tab, setTab] = useState<'banners' | 'zones'>('banners');

  // --- Banner state ---
  const [banners, setBanners] = useState<BannerItem[]>([]);
  const [vouchers, setVouchers] = useState<VoucherDTO[]>([]);
  const [bannerImgUrl, setBannerImgUrl] = useState('');
  const [bannerVoucherId, setBannerVoucherId] = useState<number | ''>('');
  const [uploadingBanner, setUploadingBanner] = useState(false);

  // --- Zone state ---
  const [zones, setZones] = useState<ZoneItem[]>([]);
  const [editingZone, setEditingZone] = useState<ZoneItem | null>(null);
  const [zoneForm, setZoneForm] = useState({
    zoneName: '',
    badge: '',
    subtitle: '',
    serviceHours: '',
    capacityInfo: '',
    galleryCaption: '',
    zoneDescription: '',
    status: 'ACTIVE',
  });
  const [newZonePhotoUrl, setNewZonePhotoUrl] = useState('');
  const [uploadingZoneImg, setUploadingZoneImg] = useState(false);

  const loadBanners = () => {
    axios.get<BannerItem[]>(`${API_URL}/manager/content/banners`)
      .then(res => setBanners(Array.isArray(res.data) ? res.data : []))
      .catch(() => setBanners([]));
  };

  const loadZones = () => {
    axios.get<ZoneItem[]>(`${API_URL}/manager/content/zones`)
      .then(res => setZones(Array.isArray(res.data) ? res.data : []))
      .catch(() => setZones([]));
  };

  useEffect(() => {
    loadBanners();
    loadZones();
    axios.get<VoucherDTO[]>(`${API_URL}/manager/vouchers`)
      .then(res => {
        const list = Array.isArray(res.data) ? res.data : [];
        setVouchers(list);
        if (list.length > 0) setBannerVoucherId(list[0].id ?? list[0].voucherId ?? '');
      })
      .catch(() => {});
  }, []);

  // --- Banner handlers ---
  const handleUploadBannerFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingBanner(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await axios.post<{ imgUrl: string }>(`${API_URL}/manager/content/banners/upload-image`, formData);
      if (res.data?.imgUrl) {
        setBannerImgUrl(res.data.imgUrl);
        toast('Đã tải ảnh banner lên máy chủ.');
      }
    } catch (err) {
      toast(getErrorMessage(err, 'Không thể tải ảnh banner.'));
    } finally {
      setUploadingBanner(false);
    }
  };

  const handleCreateBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bannerImgUrl.trim() || !bannerVoucherId) {
      toast('Vui lòng chọn voucher và nhập/tải ảnh banner.');
      return;
    }
    try {
      await axios.post(`${API_URL}/manager/content/banners`, {
        imgUrl: bannerImgUrl.trim(),
        voucherId: Number(bannerVoucherId),
      });
      setBannerImgUrl('');
      toast('Đã thêm banner mới!');
      loadBanners();
    } catch (err) {
      toast(getErrorMessage(err, 'Không thể thêm banner.'));
    }
  };

  const handleDeleteBanner = async (id: number) => {
    if (!window.confirm('Bạn có chắc muốn xóa banner này?')) return;
    try {
      await axios.delete(`${API_URL}/manager/content/banners/${id}`);
      toast('Đã xóa banner.');
      loadBanners();
    } catch (err) {
      toast(getErrorMessage(err, 'Không thể xóa banner.'));
    }
  };

  // --- Zone handlers ---
  const openZoneEditor = (z: ZoneItem) => {
    setEditingZone(z);
    setZoneForm({
      zoneName: z.zoneName || '',
      badge: z.badge || '',
      subtitle: z.subtitle || '',
      serviceHours: z.serviceHours || '',
      capacityInfo: z.capacityInfo || '',
      galleryCaption: z.galleryCaption || '',
      zoneDescription: z.zoneDescription || '',
      status: z.status || 'ACTIVE',
    });
    setNewZonePhotoUrl('');
  };

  const handleSaveZone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingZone) return;
    try {
      await axios.put(`${API_URL}/manager/content/zones/${editingZone.id}`, zoneForm);
      toast('Đã cập nhật thông tin phân khu!');
      setEditingZone(null);
      loadZones();
    } catch (err) {
      toast(getErrorMessage(err, 'Không thể lưu phân khu.'));
    }
  };

  const handleUploadZoneFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !editingZone) return;
    setUploadingZoneImg(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const upRes = await axios.post<{ imgUrl: string }>(`${API_URL}/manager/content/zones/upload-image`, formData);
      if (upRes.data?.imgUrl) {
        const added = await axios.post<ZoneImageItem>(`${API_URL}/manager/content/zones/${editingZone.id}/images`, {
          imgUrl: upRes.data.imgUrl,
        });
        setEditingZone(prev => prev ? { ...prev, images: [...prev.images, added.data] } : prev);
        loadZones();
        toast('Đã thêm ảnh cho phân khu.');
      }
    } catch (err) {
      toast(getErrorMessage(err, 'Không thể tải ảnh phân khu.'));
    } finally {
      setUploadingZoneImg(false);
    }
  };

  const handleAddZoneUrl = async () => {
    if (!editingZone || !newZonePhotoUrl.trim()) return;
    try {
      const added = await axios.post<ZoneImageItem>(`${API_URL}/manager/content/zones/${editingZone.id}/images`, {
        imgUrl: newZonePhotoUrl.trim(),
      });
      setEditingZone(prev => prev ? { ...prev, images: [...prev.images, added.data] } : prev);
      setNewZonePhotoUrl('');
      loadZones();
      toast('Đã thêm ảnh phân khu.');
    } catch (err) {
      toast(getErrorMessage(err, 'Không thể thêm ảnh phân khu.'));
    }
  };

  const handleDeleteZoneImage = async (imgId: number) => {
    if (!editingZone) return;
    try {
      await axios.delete(`${API_URL}/manager/content/zones/${editingZone.id}/images/${imgId}`);
      setEditingZone(prev => prev ? { ...prev, images: prev.images.filter(i => i.id !== imgId) } : prev);
      loadZones();
      toast('Đã xóa ảnh phân khu.');
    } catch (err) {
      toast(getErrorMessage(err, 'Không thể xóa ảnh phân khu.'));
    }
  };

  return (
    <ListPage
      title="Nội dung & Banner"
      subtitle="Quản lý banner quảng cáo trang chủ và thông tin các phân khu của resort"
    >
      <div style={{ display: 'flex', gap: 8 }}>
        <Button tone={tab === 'banners' ? 'primary' : 'secondary'} onClick={() => setTab('banners')}>
          Banner khuyến mãi ({banners.length})
        </Button>
        <Button tone={tab === 'zones' ? 'primary' : 'secondary'} onClick={() => setTab('zones')}>
          Phân khu & Tiện ích ({zones.length})
        </Button>
      </div>

      {tab === 'banners' ? (
        <div className="stack">
          <section className="card" style={{ padding: 20 }}>
            <h3 style={{ marginTop: 0 }}>Thêm banner khuyến mãi mới</h3>
            <form onSubmit={handleCreateBanner} className="form-grid" style={{ padding: 0 }}>
              <label>
                Gắn với Voucher *
                <select
                  value={bannerVoucherId}
                  onChange={e => setBannerVoucherId(Number(e.target.value))}
                >
                  <option value="">-- Chọn voucher --</option>
                  {vouchers.map(v => {
                    const id = v.id ?? v.voucherId;
                    return (
                      <option key={id} value={id}>
                        {v.voucherCode} (Giảm {v.discountPercent}%)
                      </option>
                    );
                  })}
                </select>
              </label>

              <label>
                Ảnh banner (URL hoặc tải file) *
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <input
                    value={bannerImgUrl}
                    onChange={e => setBannerImgUrl(e.target.value)}
                    placeholder="Dán URL hoặc tải ảnh..."
                    style={{ flex: 1 }}
                  />
                  <label
                    style={{
                      padding: '8px 12px',
                      borderRadius: 8,
                      border: '1px solid #cbd5e1',
                      background: '#f8fafc',
                      fontSize: 12.5,
                      cursor: uploadingBanner ? 'not-allowed' : 'pointer',
                      whiteSpace: 'nowrap',
                      margin: 0,
                    }}
                  >
                    {uploadingBanner ? 'Đang tải...' : 'Tải ảnh'}
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleUploadBannerFile} disabled={uploadingBanner} hidden />
                  </label>
                </div>
              </label>

              <div className="wide" style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button type="submit">Thêm banner</Button>
              </div>
            </form>
          </section>

          <div className="card table-card">
            <table>
              <thead>
                <tr>
                  <th>Mã</th>
                  <th>Hình ảnh</th>
                  <th>Voucher liên kết</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {banners.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', padding: 24, color: '#94a3b8' }}>
                      Chưa có banner nào.
                    </td>
                  </tr>
                ) : banners.map(b => (
                  <tr key={b.id}>
                    <td><b>#{b.id}</b></td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <img
                          src={resolveRoomImageUrl(b.imgUrl) || b.imgUrl}
                          alt={`Banner ${b.id}`}
                          style={{ width: 90, height: 50, objectFit: 'cover', borderRadius: 6, background: '#f1f5f9' }}
                        />
                        <small style={{ color: '#64748b', wordBreak: 'break-all' }}>{b.imgUrl}</small>
                      </div>
                    </td>
                    <td>
                      <b>{b.voucherCode || '—'}</b>
                      {b.discountPercent != null && <small style={{ display: 'block', color: '#059669' }}>Giảm {b.discountPercent}%</small>}
                    </td>
                    <td>
                      <Button tone="danger" onClick={() => handleDeleteBanner(b.id)}>Xóa</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="card table-card">
          <table>
            <thead>
              <tr>
                <th>Phân khu</th>
                <th>Giờ phục vụ</th>
                <th>Sức chứa</th>
                <th>Ảnh</th>
                <th>Trạng thái</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {zones.map(z => (
                <tr key={z.id}>
                  <td>
                    <b>{z.zoneName}</b>
                    {z.subtitle && <small style={{ display: 'block', color: '#64748b' }}>{z.subtitle}</small>}
                  </td>
                  <td>{z.serviceHours || '—'}</td>
                  <td>{z.capacityInfo || '—'}</td>
                  <td>{z.images?.length || 0} ảnh</td>
                  <td>
                    <Badge tone={z.status === 'ACTIVE' ? 'active' : z.status === 'OUT_OF_SERVICE' ? 'pending' : 'gray'}>
                      {z.status === 'ACTIVE' ? 'Đang hoạt động' : z.status === 'OUT_OF_SERVICE' ? 'Tạm ngưng phục vụ' : 'Ngừng hoạt động'}
                    </Badge>
                  </td>
                  <td>
                    <Button tone="ghost" onClick={() => openZoneEditor(z)}>Chỉnh sửa</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editingZone && (
        <div className="overlay" onMouseDown={e => e.target === e.currentTarget && setEditingZone(null)}>
          <div className="modal" style={{ maxWidth: 640, maxHeight: '90vh', overflowY: 'auto' }}>
            <header>
              <div>
                <p>QUẢN LÝ PHÂN KHU</p>
                <h2>{editingZone.zoneName}</h2>
              </div>
              <button className="close" type="button" onClick={() => setEditingZone(null)}>×</button>
            </header>

            <form onSubmit={handleSaveZone}>
              <div className="form-grid">
                <label>
                  Tên phân khu *
                  <input required value={zoneForm.zoneName} onChange={e => setZoneForm(f => ({ ...f, zoneName: e.target.value }))} />
                </label>

                <label>
                  Trạng thái
                  <select value={zoneForm.status} onChange={e => setZoneForm(f => ({ ...f, status: e.target.value }))}>
                    <option value="ACTIVE">Đang hoạt động</option>
                    <option value="OUT_OF_SERVICE">Tạm ngưng phục vụ</option>
                    <option value="INACTIVE">Ngừng hoạt động</option>
                  </select>
                </label>

                <label>
                  Nhãn nổi bật (Badge)
                  <input value={zoneForm.badge} onChange={e => setZoneForm(f => ({ ...f, badge: e.target.value }))} placeholder="VD: Hot spot" />
                </label>

                <label>
                  Giờ phục vụ
                  <input value={zoneForm.serviceHours} onChange={e => setZoneForm(f => ({ ...f, serviceHours: e.target.value }))} placeholder="VD: 06:00 – 22:00" />
                </label>

                <label>
                  Sức chứa
                  <input value={zoneForm.capacityInfo} onChange={e => setZoneForm(f => ({ ...f, capacityInfo: e.target.value }))} placeholder="VD: 120 khách" />
                </label>

                <label>
                  Tiêu đề album ảnh
                  <input value={zoneForm.galleryCaption} onChange={e => setZoneForm(f => ({ ...f, galleryCaption: e.target.value }))} />
                </label>

                <label className="wide">
                  Phụ đề ngắn
                  <input value={zoneForm.subtitle} onChange={e => setZoneForm(f => ({ ...f, subtitle: e.target.value }))} />
                </label>

                <label className="wide">
                  Mô tả phân khu
                  <textarea rows={3} value={zoneForm.zoneDescription} onChange={e => setZoneForm(f => ({ ...f, zoneDescription: e.target.value }))} />
                </label>

                <div className="wide">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <b style={{ fontSize: 13 }}>Ảnh phân khu ({editingZone.images.length})</b>
                    <label style={{ padding: '4px 10px', borderRadius: 6, border: '1px solid #cbd5e1', background: '#f8fafc', fontSize: 12, cursor: 'pointer' }}>
                      {uploadingZoneImg ? 'Đang tải...' : '+ Tải ảnh từ máy'}
                      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleUploadZoneFile} disabled={uploadingZoneImg} hidden />
                    </label>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 8 }}>
                    {editingZone.images.map(img => (
                      <div key={img.id} style={{ position: 'relative', height: 64, borderRadius: 6, overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                        <img src={resolveRoomImageUrl(img.imgUrl) || img.imgUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        <button
                          type="button"
                          onClick={() => handleDeleteZoneImage(img.id)}
                          style={{ position: 'absolute', top: 3, right: 3, width: 18, height: 18, borderRadius: '50%', border: 'none', background: 'rgba(0,0,0,0.65)', color: '#fff', cursor: 'pointer', fontSize: 11 }}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <input
                      value={newZonePhotoUrl}
                      onChange={e => setNewZonePhotoUrl(e.target.value)}
                      placeholder="Hoặc dán link ảnh phân khu..."
                      style={{ flex: 1, padding: '6px 10px', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 12.5 }}
                    />
                    <Button type="button" tone="secondary" onClick={handleAddZoneUrl} disabled={!newZonePhotoUrl.trim()}>
                      Thêm link
                    </Button>
                  </div>
                </div>
              </div>

              <footer>
                <Button tone="secondary" type="button" onClick={() => setEditingZone(null)}>Hủy</Button>
                <Button type="submit">Lưu thay đổi</Button>
              </footer>
            </form>
          </div>
        </div>
      )}
    </ListPage>
  );
}
