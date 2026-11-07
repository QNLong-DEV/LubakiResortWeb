import React, { useState } from 'react';
import axios from 'axios';
import { Button } from './UI';

// Phần quản lý chưa có đăng nhập nên tạm ghi nhận theo tài khoản manager01, giống MessagesScreen
const CURRENT_STAFF_ACCOUNT_ID = 4;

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
    axios.post(`http://localhost:8080/api/manager/bookings/${bookingId}/no-show`, {
      cancelledBy: CURRENT_STAFF_ACCOUNT_ID,
      note: note.trim()
    })
      .then(() => {
        toast('Đã hủy đơn với lý do khách không đến');
        onSuccess();
        close();
      })
      .catch(err => {
        console.error('Lỗi ghi nhận khách không đến:', err);
        toast('Không thể hủy đơn, vui lòng tải lại trang và thử lại.');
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
