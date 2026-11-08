import React, { useState } from 'react';
import { addDays, countNights, defaultStay, getToday } from '../utils/roomAvailability';
import '../styles/RoomFilter.css';

const roomTypes = ['Tất cả', 'Standard', 'VIP', 'Luxury', 'President'];

const calendarIcon = (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2" aria-hidden="true">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
);

// Ô giá chỉ giữ chữ số, hiển thị có dấu chấm ngăn cách hàng nghìn: "1500000" -> "1.500.000"
const digitsOnly = (value) => value.replace(/\D/g, '');
const formatMoney = (digits) => (digits ? Number(digits).toLocaleString('vi-VN') : '');

const emptyDraft = {
    keyword: '',
    checkIn: defaultStay.checkIn,
    checkOut: defaultStay.checkOut,
    tier: 'Tất cả',
    guests: '',
    priceFrom: '',
    priceTo: '',
};

// Kiểm tra dữ liệu, trả về { filters } nếu hợp lệ hoặc { error } nếu sai
const buildFilters = (draft) => {
    if (draft.checkIn || draft.checkOut) {
        if (!draft.checkIn || !draft.checkOut) return { error: 'Vui lòng chọn đủ ngày nhận và ngày trả phòng.' };
        if (draft.checkIn < getToday()) return { error: 'Ngày nhận phòng không được ở trong quá khứ.' };
        if (draft.checkOut <= draft.checkIn) return { error: 'Ngày trả phòng phải sau ngày nhận phòng.' };
    }

    const guests = draft.guests === '' ? null : Number(draft.guests);
    if (guests !== null && (!Number.isInteger(guests) || guests < 1)) {
        return { error: 'Số lượng người phải là số nguyên lớn hơn 0.' };
    }

    const priceFrom = draft.priceFrom === '' ? null : Number(draft.priceFrom);
    const priceTo = draft.priceTo === '' ? null : Number(draft.priceTo);
    if (priceFrom !== null && priceTo !== null && priceFrom > priceTo) {
        return { error: 'Giá từ không được lớn hơn giá đến.' };
    }

    return {
        filters: {
            keyword: draft.keyword.trim(),
            checkIn: draft.checkIn,
            checkOut: draft.checkOut,
            tier: draft.tier,
            guests,
            priceFrom,
            priceTo,
        },
    };
};

// onApply(filters) khi bấm "Áp dụng bộ lọc", onReset() khi xóa bộ lọc. isApplied: đang có bộ lọc
const RoomFilter = ({ onApply, onReset, isApplied }) => {
    const [draft, setDraft] = useState(emptyDraft);
    const [error, setError] = useState('');

    const nights = countNights(draft.checkIn, draft.checkOut);
    const update = (field, value) => {
        setDraft((prev) => ({ ...prev, [field]: value }));
        setError('');
    };

    // Dời ngày trả khi ngày nhận mới không còn trước ngày trả, để luôn có ít nhất 1 đêm
    const handleCheckInChange = (value) => {
        setDraft((prev) => ({
            ...prev,
            checkIn: value,
            checkOut: value && prev.checkOut && prev.checkOut <= value ? addDays(value, 1) : prev.checkOut,
        }));
        setError('');
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        const result = buildFilters(draft);
        if (result.error) {
            setError(result.error);
            return;
        }
        onApply(result.filters);
    };

    const handleReset = () => {
        setDraft(emptyDraft);
        setError('');
        onReset();
    };

    return (
        <form className="room-filter-card" onSubmit={handleSubmit} noValidate>
            <h2 className="filter-title serif-font">Tìm Kiếm & Lọc Phòng</h2>

            {/* Ô tìm kiếm: nhấn Enter cũng áp dụng bộ lọc */}
            <div className="search-box">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#cfcfcf" strokeWidth="2" aria-hidden="true">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                    type="text"
                    placeholder="Tìm kiếm tên hoặc số phòng"
                    aria-label="Tìm kiếm tên hoặc số phòng"
                    value={draft.keyword}
                    onChange={(e) => update('keyword', e.target.value)}
                />
            </div>

            {/* Hàng ngày nhận - ngày trả - số đêm */}
            <div className="filter-row-dates">
                <div className="filter-group">
                    <label htmlFor="filter-check-in">Ngày nhận</label>
                    <div className="input-with-icon">
                        {calendarIcon}
                        <input
                            id="filter-check-in"
                            type="date"
                            min={getToday()}
                            value={draft.checkIn}
                            onChange={(e) => handleCheckInChange(e.target.value)}
                        />
                    </div>
                </div>

                <div className="filter-group">
                    <label htmlFor="filter-check-out">Ngày trả</label>
                    <div className="input-with-icon">
                        {calendarIcon}
                        <input
                            id="filter-check-out"
                            type="date"
                            min={draft.checkIn ? addDays(draft.checkIn, 1) : getToday()}
                            value={draft.checkOut}
                            onChange={(e) => update('checkOut', e.target.value)}
                        />
                    </div>
                </div>

                <div className="filter-group">
                    <label htmlFor="filter-nights">Số đêm</label>
                    <input
                        id="filter-nights"
                        type="text"
                        className="nights-input"
                        value={nights > 0 ? `${nights} đêm` : '—'}
                        readOnly
                    />
                </div>
            </div>

            {/* Hàng loại phòng & số lượng người */}
            <div className="filter-row-options">
                <div className="filter-group">
                    <span className="filter-label">Loại phòng</span>
                    <div className="type-pills">
                        {roomTypes.map((type) => (
                            <button
                                key={type}
                                type="button"
                                className={`type-pill ${draft.tier === type ? 'active' : ''}`}
                                aria-pressed={draft.tier === type}
                                onClick={() => update('tier', type)}
                            >
                                {type}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="filter-group guests-group">
                    <label htmlFor="filter-guests">Số lượng người</label>
                    <input
                        id="filter-guests"
                        type="number"
                        min={1}
                        placeholder="Bất kỳ"
                        value={draft.guests}
                        onChange={(e) => update('guests', e.target.value)}
                    />
                </div>
            </div>

            {/* Khoảng giá mỗi đêm, để trống là không giới hạn */}
            <div className="filter-group">
                <span className="filter-label">Khoảng giá mỗi đêm</span>
                <div className="price-range-row">
                    <div className="price-box">
                        <span>Giá từ</span>
                        <input
                            type="text"
                            inputMode="numeric"
                            placeholder="Không giới hạn"
                            aria-label="Giá từ"
                            value={formatMoney(draft.priceFrom)}
                            onChange={(e) => update('priceFrom', digitsOnly(e.target.value))}
                        />
                        <span>VNĐ</span>
                    </div>
                    <div className="price-box">
                        <span>Giá đến</span>
                        <input
                            type="text"
                            inputMode="numeric"
                            placeholder="Không giới hạn"
                            aria-label="Giá đến"
                            value={formatMoney(draft.priceTo)}
                            onChange={(e) => update('priceTo', digitsOnly(e.target.value))}
                        />
                        <span>VNĐ</span>
                    </div>
                </div>
            </div>

            {error && (
                <p className="filter-error" role="alert">
                    {error}
                </p>
            )}

            <div className="filter-actions">
                <button type="submit" className="apply-filter-btn">
                    Áp dụng bộ lọc
                </button>
                {isApplied && (
                    <button type="button" className="reset-filter-btn" onClick={handleReset}>
                        Xóa bộ lọc
                    </button>
                )}
            </div>
        </form>
    );
};

export default RoomFilter;
