import { useEffect, useState } from 'react';
import axios from 'axios';
import { Badge, Search, ListPage, Pagination } from '../components/UI';
import { ActivityLogsDTO } from '../types';
import { ACTIVITY_LOG_STATUS, statusMeta } from '../statuses';
import { API_URL, removeAccents } from '../utils/managerAuth';
import { formatActivityLogData, formatIsoDatesInText } from '../utils/formatActivityLog';

export function LogsScreen() {
  const [logs, setLogs] = useState<ActivityLogsDTO[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);
  const [search, setSearch] = useState<string>('');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const pageSize = 8;

  // 1. Tải danh sách nhật ký từ Backend
  const fetchLogs = async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await axios.get(`${API_URL}/manager/activityLogs`);
      setLogs(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Lỗi tải nhật ký:', err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  // 2. Tìm kiếm theo từ khóa (không phân biệt dấu) và khoảng thời gian (Từ ngày - Đến ngày)
  const filteredLogs = logs.filter(r => {
    const q = removeAccents(search);
    if (q) {
      const beforeReadable = formatActivityLogData(r.beforeData);
      const afterReadable = formatActivityLogData(r.afterData);
      const target = removeAccents(
        `${r.action || ''} ${r.target || ''} ${r.description || ''} ${r.performedBy || ''} ${r.beforeData || ''} ${r.afterData || ''} ${beforeReadable} ${afterReadable}`
      );
      if (!target.includes(q)) return false;
    }

    // Lọc theo ngày
    const logDate = (r.createdAt || '').slice(0, 10);
    if (dateFrom && logDate && logDate < dateFrom) return false;
    if (dateTo && logDate && logDate > dateTo) return false;

    return true;
  });

  // 3. Phân trang
  const paginatedLogs = filteredLogs.slice((page - 1) * pageSize, page * pageSize);

  // Định dạng ngày giờ hiển thị
  const formatDate = (isoStr: string) => {
    if (!isoStr) return '—';
    const d = new Date(isoStr);
    return isNaN(d.getTime()) ? isoStr : d.toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <ListPage 
      title="Nhật ký hoạt động" 
      subtitle="Truy vết các thao tác quan trọng trong hệ thống"
    >
      <div className="filters">
        <Search 
          value={search}
          onChange={v => { setSearch(v); setPage(1); }}
          placeholder="Tìm hành động, đối tượng, mô tả, người thực hiện..."
        />

        {/* Bộ lọc ngày tháng */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#fff', border: '1px solid #cbd5e1', borderRadius: 8, padding: '5px 12px' }}>
          <small style={{ color: '#64748b', fontSize: 12, fontWeight: 600 }}>Từ:</small>
          <input 
            type="date"
            value={dateFrom}
            onChange={e => { setDateFrom(e.target.value); setPage(1); }}
            style={{ border: 'none', outline: 'none', fontSize: 13, background: 'transparent' }}
          />
          <small style={{ color: '#64748b', fontSize: 12, fontWeight: 600 }}>Đến:</small>
          <input 
            type="date"
            value={dateTo}
            onChange={e => { setDateTo(e.target.value); setPage(1); }}
            style={{ border: 'none', outline: 'none', fontSize: 13, background: 'transparent' }}
          />
          {(dateFrom || dateTo) && (
            <button 
              onClick={() => { setDateFrom(''); setDateTo(''); setPage(1); }}
              title="Xóa bộ lọc ngày"
              style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#ef4444', fontWeight: 'bold', fontSize: 14, marginLeft: 4 }}
            >
              ✕
            </button>
          )}
        </div>
      </div>

      <div className="card table-card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Thời gian</th>
                <th>Người thực hiện</th>
                <th>Hành động</th>
                <th>Đối tượng</th>
                <th>Mô tả chi tiết</th>
                <th>Dữ liệu trước / sau</th>
                <th>Kết quả</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 28, color: '#94a3b8' }}>
                    Đang tải nhật ký hoạt động...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 28, color: '#ef4444' }}>
                    Không thể tải nhật ký hoạt động. Vui lòng thử lại sau.
                  </td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 28, color: '#94a3b8' }}>
                    {search || dateFrom || dateTo 
                      ? 'Không tìm thấy nhật ký nào phù hợp với bộ lọc.' 
                      : 'Không có dữ liệu nhật ký nào.'}
                  </td>
                </tr>
              ) : (
                paginatedLogs.map(r => {
                  const beforeText = formatActivityLogData(r.beforeData);
                  const afterText = formatActivityLogData(r.afterData);
                  return (
                    <tr key={r.id}>
                      <td>
                        <small style={{ color: '#64748b' }}>{formatDate(r.createdAt)}</small>
                      </td>
                      <td><b>{r.performedBy || 'Quản lý'}</b></td>
                      <td><b>{r.action}</b></td>
                      <td><code>{formatIsoDatesInText(r.target || '') || '—'}</code></td>
                      <td style={{ maxWidth: 220, whiteSpace: 'normal', wordBreak: 'break-word' }}>
                        {r.description ? formatIsoDatesInText(r.description) : '—'}
                      </td>
                      <td style={{ minWidth: 260, maxWidth: 360, whiteSpace: 'normal', fontSize: 12, color: '#475569', lineHeight: 1.5 }}>
                        {!beforeText && !afterText ? (
                          '—'
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            {beforeText && (
                              <span style={{ color: '#64748b', wordBreak: 'break-word' }}>
                                <b>Trước:</b> {beforeText}
                              </span>
                            )}
                            {afterText && (
                              <span style={{ color: '#0f172a', wordBreak: 'break-word' }}>
                                <b>Sau:</b> {afterText}
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                      <td>
                        <Badge tone={statusMeta(ACTIVITY_LOG_STATUS, r.status).tone}>
                          {statusMeta(ACTIVITY_LOG_STATUS, r.status).label}
                        </Badge>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <Pagination 
          current={page}
          total={filteredLogs.length}
          pageSize={pageSize}
          onChange={setPage}
        />
      </div>
    </ListPage>
  );
}
