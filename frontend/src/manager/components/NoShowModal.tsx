import React, { useState } from 'react';
import axios from 'axios';
import { Button } from './UI';
import { API_URL, getErrorMessage } from '../utils/managerAuth';

export function NoShowModal({
  bookingId,
  close,
  onSuccess,
  toast
}: {
  bookingId: number;
  close: () => void;
  onSuccess: () => void;
  toast: (msg: string) => void;
}) {
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    // Không gửi cancelledBy: phân hệ quản lý chưa có đăng nhập, backend tự ghi nhận theo tài khoản
    // quản lý đang hoạt động (trước đây gửi cứng ID 4 là tài khoản khách hàng nên luôn bị từ chối)
    axios.post(`${API_URL}/manager/bookings/${bookingId}/no-show`, {
      note: note.trim()
    })
      .then(() => {
        toast('Đã hủy đơn với lý do khách không đến');
        onSuccess();
        close();
      })
      .catch(err => {
        console.error('Lỗi ghi nhận khách không đến:', err);
        toast(getErrorMessage(err, 'Không thể hủy đơn, vui lòng tải lại trang và thử lại.'));
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

  return (
    <div className="overlay" onMouseDown={e => e.target === e.currentTarget && close()}>
      <div className="modal" style={{ maxWidth: 460 }}>
        <header>
          <div>
            <p>ĐƠN ĐẶT PHÒNG #{bookingId}</p>
            <h2>Xác nhận khách không đến</h2>
          </div>
          <button className="close" onClick={close} type="button">×</button>
        </header>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <p className="wide" style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: '#475569' }}>
              Đơn sẽ chuyển sang "Đã hủy" với lý do "Khách không đến" và khách xem được lý do này ở lịch sử đặt phòng.
              Đơn đã thanh toán bị phạt 100% và không hoàn tiền; đơn chưa thanh toán không tính phí phạt.
            </p>
            <label className="wide">
              Ghi chú của nhân viên
              <textarea
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="VD: Đã gọi cho khách 2 lần nhưng không liên lạc được..."
                rows={3}
                maxLength={500}
              />
            </label>
          </div>

          <footer>
            <Button tone="secondary" onClick={close} type="button">Quay lại</Button>
            <Button type="submit" tone="danger" disabled={submitting}>
              {submitting ? 'Đang lưu...' : 'Xác nhận hủy phòng'}
            </Button>
          </footer>
        </form>
      </div>
    </div>
  );
}
