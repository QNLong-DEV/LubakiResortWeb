import React, { useState } from 'react';
import TimeSelect24 from './TimeSelect24';
import { TIME_RULES } from './chatConstants';
import { getErrorMessage } from '../../api/client';
import { formatDate } from '../../utils/format';

// Kiểm tra giờ nằm trong khung cho phép (backend cũng kiểm tra lại)
const validateTime = (rule, time) =>
    time < rule.min || time > rule.max
        ? `${rule.label} chỉ nhận yêu cầu từ ${rule.min} đến ${rule.max} (giờ tiêu chuẩn: nhận 14:00, trả 12:00).`
        : '';

// Form yêu cầu đổi giờ nhận / trả phòng trong hộp thoại của đơn
const TimeChangeForm = ({ conversation, onCancel, onSubmit }) => {
    const [detailId, setDetailId] = useState(conversation.rooms[0]?.bookingDetailId);
    const [type, setType] = useState('EARLY_CHECKIN');
    const [time, setTime] = useState(TIME_RULES.EARLY_CHECKIN.default);
    const [reason, setReason] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [serverError, setServerError] = useState('');

    const room = conversation.rooms.find((r) => r.bookingDetailId === detailId) ?? conversation.rooms[0];
    const rule = TIME_RULES[type];
    // Nhận sớm áp dụng ngày nhận phòng, trả muộn áp dụng ngày trả phòng của phòng đó
    const date = type === 'EARLY_CHECKIN' ? room?.checkIn : room?.checkOut;
    const error = validateTime(rule, time);

    const chooseType = (next) => {
        setType(next);
        setTime(TIME_RULES[next].default);
    };

    const handleSubmit = async () => {
        setSubmitting(true);
        setServerError('');
        try {
            await onSubmit({ bookingDetailId: room.bookingDetailId, type, requestedTime: time, reason: reason.trim() || null });
        } catch (err) {
            setServerError(getErrorMessage(err, 'Không gửi được yêu cầu, vui lòng thử lại.'));
            setSubmitting(false);
        }
    };

    if (!room) {
        return (
            <div className="cw-time-form">
                <p className="cw-error">Đơn chưa có phòng để đổi giờ.</p>
                <div className="cw-form-actions"><button type="button" className="cw-btn-dark" onClick={onCancel}>Đóng</button></div>
            </div>
        );
    }

    return (
        <div className="cw-time-form" role="dialog" aria-label={`Yêu cầu đổi giờ cho đơn ${conversation.bookingCode}`}>
            <div className="cw-time-head">
                <strong>Yêu cầu đổi giờ · Đơn {conversation.bookingCode}</strong>
                <span>Nhân viên sẽ kiểm tra lịch phòng và trả lời trong hộp thoại này.</span>
            </div>

            {conversation.rooms.length > 1 && (
                <label>
                    <span>Phòng</span>
                    <select value={room.bookingDetailId} onChange={(e) => setDetailId(Number(e.target.value))}>
                        {conversation.rooms.map((r) => <option key={r.bookingDetailId} value={r.bookingDetailId}>{r.label}</option>)}
                    </select>
                </label>
            )}

            <div className="cw-kind-row" role="radiogroup" aria-label="Loại yêu cầu">
                {Object.entries(TIME_RULES).map(([key, value]) => (
                    <button
                        key={key}
                        type="button"
                        role="radio"
                        aria-checked={type === key}
                        className={`cw-chip ${type === key ? 'active' : ''}`}
                        onClick={() => chooseType(key)}
                    >
                        {value.label}
                    </button>
                ))}
            </div>

            <div className="cw-time-row">
                <label>
                    <span>Ngày</span>
                    <input type="text" value={formatDate(date)} disabled />
                </label>
                <label>
                    <span>Giờ mong muốn</span>
                    <TimeSelect24 value={time} onChange={setTime} />
                </label>
            </div>

            <label>
                <span>Lý do (không bắt buộc)</span>
                <input type="text" maxLength={200} placeholder="VD: chuyến bay hạ cánh lúc 9:00" value={reason} onChange={(e) => setReason(e.target.value)} />
            </label>

            {(error || serverError) && <p className="cw-error" role="alert">{error || serverError}</p>}
            <p className="cw-hint">Nhận sớm / trả muộn có thể phát sinh phụ thu, nhân viên sẽ báo trước khi xác nhận.</p>

            <div className="cw-form-actions">
                <button type="button" className="cw-btn-dark" onClick={onCancel} disabled={submitting}>Hủy</button>
                <button type="button" className="cw-btn-gold" onClick={handleSubmit} disabled={Boolean(error) || submitting}>
                    {submitting ? 'Đang gửi...' : 'Gửi yêu cầu'}
                </button>
            </div>
        </div>
    );
};

export default TimeChangeForm;
