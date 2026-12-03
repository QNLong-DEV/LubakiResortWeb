import React, { useEffect, useRef } from 'react';
import '../styles/OrderActionModal.css';
import '../styles/ConfirmDialog.css';

/*
 * Hộp thoại hỏi lại khách trước thao tác quan trọng (đặt phòng, hủy đơn, cập nhật đơn).
 * - details: danh sách [nhãn, giá trị] tóm tắt thao tác (tùy chọn)
 * - tone: 'gold' (mặc định) hoặc 'danger' cho thao tác không hoàn tác được như hủy đơn
 * - busy: đang gửi lên server thì khóa nút và không cho đóng
 * Bấm nền tối hoặc phím Esc để đóng (khi không bận).
 */
const ConfirmDialog = ({
    open,
    title,
    message,
    details = [],
    note,
    error,
    confirmLabel = 'Đồng ý',
    cancelLabel = 'Quay lại',
    busyLabel = 'Đang xử lý...',
    tone = 'gold',
    busy = false,
    onConfirm,
    onClose,
    children,
}) => {
    const confirmRef = useRef(null);
    // Giữ hàm đóng và trạng thái bận mới nhất trong ref: trang cha truyền hàm mới mỗi lần render,
    // không để effect chạy lại (tránh focus nhảy về nút xác nhận sau mỗi lần render)
    const latest = useRef({ busy, onClose });
    latest.current = { busy, onClose };

    useEffect(() => {
        if (!open) return undefined;
        confirmRef.current?.focus();
        const onKey = (e) => {
            if (e.key === 'Escape' && !latest.current.busy) latest.current.onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open]);

    if (!open) return null;

    return (
        <div className="order-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}>
            <div className="order-modal-box confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="confirm-dialog-title">
                <h3 id="confirm-dialog-title" className="modal-heading">{title}</h3>
                {message && <p className="modal-sub">{message}</p>}

                {details.length > 0 && (
                    <dl className="confirm-dialog-details">
                        {details.map(([label, value]) => (
                            <div key={label}>
                                <dt>{label}</dt>
                                <dd>{value}</dd>
                            </div>
                        ))}
                    </dl>
                )}

                {children}
                {note && <p className="confirm-dialog-note">{note}</p>}
                {error && <p className="confirm-dialog-error" role="alert">{error}</p>}

                <div className="modal-actions">
                    <button type="button" className="btn-modal-dark" disabled={busy} onClick={onClose}>
                        {cancelLabel}
                    </button>
                    <button
                        ref={confirmRef}
                        type="button"
                        className={tone === 'danger' ? 'btn-modal-danger' : 'btn-modal-gold'}
                        disabled={busy}
                        onClick={onConfirm}
                    >
                        {busy ? busyLabel : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmDialog;
