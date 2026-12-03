import React, { useState } from 'react';
import StarRating from './StarRating';
import { createReview, deleteReview, updateReview } from '../../api/reviewApi';
import { getErrorMessage } from '../../api/client';
import '../../styles/Review.css';

const MAX_COMMENT = 1000;
const RATING_TEXT = { 1: 'Rất tệ', 2: 'Chưa tốt', 3: 'Bình thường', 4: 'Tốt', 5: 'Tuyệt vời' };

/**
 * Hộp thoại viết hoặc sửa đánh giá cho một phòng trong đơn đã trả phòng.
 * - Viết mới (UC24): truyền target = { bookingDetailId, roomLabel, bookingCode }.
 * - Sửa (UC26): truyền thêm review = { id, rating, comment }. Mỗi lần sửa backend lưu lịch sử.
 * - Xóa (UC27): khi sửa có nút "Xóa đánh giá", bấm xong hỏi lại một lần rồi mới xóa.
 * onSaved(review) chạy sau khi lưu thành công; onDeleted() chạy sau khi xóa (không truyền thì gọi onSaved).
 */
const ReviewFormModal = ({ accountId, target, review, onClose, onSaved, onDeleted }) => {
    const isEdit = Boolean(review);
    const [rating, setRating] = useState(review?.rating ?? 5);
    const [comment, setComment] = useState(review?.comment ?? '');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [confirmDelete, setConfirmDelete] = useState(false);

    const handleDelete = async () => {
        setSaving(true);
        setError('');
        try {
            await deleteReview(review.id, accountId);
            (onDeleted ?? onSaved)?.(null);
            onClose();
        } catch (err) {
            setError(getErrorMessage(err, 'Không xóa được đánh giá, vui lòng thử lại.'));
            setSaving(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError('');
        try {
            const body = { accountId, rating, comment: comment.trim() || null };
            const saved = isEdit
                ? await updateReview(review.id, body)
                : await createReview({ ...body, bookingDetailId: target.bookingDetailId });
            onSaved?.(saved);
            onClose();
        } catch (err) {
            setError(getErrorMessage(err, 'Không lưu được đánh giá, vui lòng thử lại.'));
            setSaving(false);
        }
    };

    return (
        <div className="rv-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && !saving && onClose()}>
            <form className="rv-modal" onSubmit={handleSubmit} role="dialog" aria-modal="true" aria-labelledby="rv-modal-title">
                <h3 id="rv-modal-title" className="rv-modal-title">{isEdit ? 'Sửa đánh giá' : 'Đánh giá kỳ lưu trú'}</h3>
                <p className="rv-modal-sub">{target.roomLabel} · Đơn {target.bookingCode}</p>

                <div className="rv-rating-row">
                    <StarRating value={rating} onChange={setRating} size={26} />
                    <span className="rv-rating-text">{RATING_TEXT[rating]}</span>
                </div>

                <label className="rv-field">
                    <span>Nhận xét (không bắt buộc)</span>
                    <textarea
                        rows={5}
                        maxLength={MAX_COMMENT}
                        placeholder="Chia sẻ về căn phòng, dịch vụ và điều khiến kỳ nghỉ của bạn đáng nhớ..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                    />
                    <small className="rv-counter">{comment.length}/{MAX_COMMENT}</small>
                </label>

                {isEdit && <p className="rv-note">Bạn có thể sửa nhiều lần; đánh giá sẽ hiện nhãn "Đã chỉnh sửa".</p>}
                {error && <p className="rv-error" role="alert">{error}</p>}

                {confirmDelete ? (
                    <div className="rv-delete-confirm" role="alertdialog" aria-labelledby="rv-delete-text">
                        <p id="rv-delete-text">Xóa đánh giá này? Thao tác không hoàn tác được; bạn có thể viết đánh giá mới cho phòng sau đó.</p>
                        <div className="rv-modal-actions">
                            <button type="button" className="rv-btn-dark" onClick={() => setConfirmDelete(false)} disabled={saving}>Không xóa</button>
                            <button type="button" className="rv-btn-danger" onClick={handleDelete} disabled={saving}>
                                {saving ? 'Đang xóa...' : 'Xóa đánh giá'}
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="rv-modal-actions">
                        {isEdit && (
                            <button type="button" className="rv-btn-link-danger" onClick={() => setConfirmDelete(true)} disabled={saving}>
                                Xóa đánh giá
                            </button>
                        )}
                        <button type="button" className="rv-btn-dark" onClick={onClose} disabled={saving}>Hủy</button>
                        <button type="submit" className="rv-btn-gold" disabled={saving}>
                            {saving ? 'Đang lưu...' : isEdit ? 'Lưu thay đổi' : 'Gửi đánh giá'}
                        </button>
                    </div>
                )}
            </form>
        </div>
    );
};

export default ReviewFormModal;
