import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from './UI';
import { getFeeTypeLabel } from '../../shared/feeTypes';
import { API_URL, getErrorMessage } from '../utils/managerAuth';

interface FeeTypeOption {
  id: number;
  name: string;
}

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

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
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    axios.get<FeeTypeOption[]>(`${API_URL}/manager/bookings/type-of-fees`)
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

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const selectedType = feeTypes.find(ft => ft.id === typeOfFeeId);
  const requiresEvidence = selectedType?.name === 'DAMAGE_COMPENSATION_FEE';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type)) {
      toast('Ảnh minh chứng chỉ nhận JPG, PNG hoặc WEBP.');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast('Ảnh minh chứng tối đa 2MB.');
      e.target.value = '';
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setEvidenceFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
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
    if (requiresEvidence && !evidenceFile) {
      toast('Phí bồi thường tổn thất cần có ảnh minh chứng.');
      return;
    }

    setSubmitting(true);
    try {
      let evidenceImgUrl: string | undefined;
      if (evidenceFile) {
        const formData = new FormData();
        formData.append('file', evidenceFile);
        const uploadRes = await axios.post<{ imgUrl: string }>(
          `${API_URL}/manager/bookings/extra-fees/evidence`,
          formData
        );
        evidenceImgUrl = uploadRes.data?.imgUrl;
      }

      await axios.post(`${API_URL}/manager/bookings/${bookingId}/extra-fees`, {
        typeOfFeeId: Number(typeOfFeeId),
        amount: numAmount,
        note: note.trim(),
        evidenceImgUrl,
      });

      toast('Thêm chi phí phát sinh thành công!');
      onSuccess();
      close();
    } catch (err) {
      console.error('Lỗi thêm phụ phí:', err);
      toast(getErrorMessage(err, 'Không thể thêm phụ phí, vui lòng thử lại.'));
    } finally {
      setSubmitting(false);
    }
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
                    {getFeeTypeLabel(ft.name)}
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

            <label className="wide">
              Ảnh minh chứng {requiresEvidence ? '*' : '(tùy chọn)'}
              <input
                type="file"
                accept={IMAGE_TYPES.join(',')}
                onChange={handleFileChange}
              />
              {previewUrl && (
                <img
                  src={previewUrl}
                  alt="Xem trước minh chứng"
                  style={{ marginTop: 8, maxHeight: 120, borderRadius: 6, objectFit: 'cover', border: '1px solid #cbd5e1' }}
                />
              )}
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
