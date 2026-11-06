import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from './UI';

interface FeeTypeOption {
  id: number;
  name: string;
}

const feeTypeLabels: Record<string, string> = {
  DAMAGE: 'Hư hại đồ đạc / trang thiết bị',
  MINIBAR: 'Sử dụng đồ uống Minibar',
  LATE_CHECKOUT: 'Phụ thu trả phòng muộn (Late checkout)',
  OTHER: 'Chi phí phát sinh khác'
};

export function AddExtraFeeModal({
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
  const [feeTypes, setFeeTypes] = useState<FeeTypeOption[]>([]);
  const [typeOfFeeId, setTypeOfFeeId] = useState<number | ''>('');
  const [amount, setAmount] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    axios.get<FeeTypeOption[]>('http://localhost:8080/api/manager/bookings/type-of-fees')
      .then(res => {
        setFeeTypes(res.data);
        if (res.data.length > 0) {
          setTypeOfFeeId(res.data[0].id);
        }
      })
      .catch(err => {
        console.error('Không tải được danh mục loại phí:', err);
      });
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = Number(amount.replace(/\D/g, ''));
    if (!typeOfFeeId) {
      toast('Vui lòng chọn loại phí');
      return;
    }
    if (!numAmount || numAmount <= 0) {
      toast('Vui lòng nhập số tiền hợp lệ');
      return;
    }

    setSubmitting(true);
    axios.post(`http://localhost:8080/api/manager/bookings/${bookingId}/extra-fees`, {
      typeOfFeeId: Number(typeOfFeeId),
      amount: numAmount,
      note: note.trim()
    })
      .then(() => {
        toast('Thêm chi phí phát sinh thành công!');
        onSuccess();
        close();
      })
      .catch(err => {
        console.error('Lỗi thêm phụ phí:', err);
        toast('Không thể thêm phụ phí, vui lòng thử lại.');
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
            <h2>Thêm chi phí phát sinh</h2>
          </div>
          <button className="close" onClick={close} type="button">×</button>
        </header>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <label className="wide">
              Loại chi phí phát sinh *
              <select
                value={typeOfFeeId}
                onChange={e => setTypeOfFeeId(Number(e.target.value))}
                style={{ width: '100%', padding: '10px', borderRadius: 8, border: '1px solid #ccc' }}
              >
                {feeTypes.map(ft => (
                  <option key={ft.id} value={ft.id}>
                    {feeTypeLabels[ft.name] || ft.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="wide">
              Số tiền phụ thu (VNĐ) *
              <input
                required
                type="number"
                min="1000"
                step="1000"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="VD: 150000"
              />
            </label>

            <label className="wide">
              Ghi chú chi tiết
              <textarea
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="VD: Khách làm vỡ ly rượu vang, dùng 2 lon nước ngọt..."
                rows={3}
              />
            </label>
          </div>

          <footer>
            <Button tone="secondary" onClick={close} type="button">Hủy</Button>
            <Button type="submit" tone="primary" disabled={submitting}>
              {submitting ? 'Đang lưu...' : 'Lưu chi phí'}
            </Button>
          </footer>
        </form>
      </div>
    </div>
  );
}
