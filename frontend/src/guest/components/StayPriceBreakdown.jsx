import React from 'react';
import { NIGHT_KIND_LABEL, getStayBreakdown } from '../../shared/roomPricing';
import { formatPrice } from '../utils/format';
import '../styles/StayPriceBreakdown.css';

/*
 * Tách tiền phòng theo loại đêm (QTA-05) và ghi chú lý do tăng giá:
 * ngày thường 100%, cuối tuần (Thứ 6, Thứ 7, Chủ nhật) 120%, lễ / Tết 150%.
 * Chỉ để hiển thị; số tiền chính thức vẫn do backend tính (RoomPriceCalculator).
 */

const rateText = (rate) => (rate > 1 ? ` (+${Math.round((rate - 1) * 100)}%)` : '');

// Dòng tóm tắt một hàng, dùng trong bảng tổng kết thanh toán:
// "2 đêm ngày thường × 1.000.000đ + 1 đêm cuối tuần × 1.200.000đ (+20%)"
export const summarizeStayPrice = (basePrice, checkIn, checkOut) => {
    const { groups } = getStayBreakdown(basePrice, checkIn, checkOut);
    return groups
        .map((g) => `${g.nights.length} đêm ${NIGHT_KIND_LABEL[g.kind].toLowerCase()} × ${formatPrice(g.unitPrice)}${rateText(g.rate)}`)
        .join(' + ');
};

// Danh sách đêm tăng giá kèm lý do, để gom thành ghi chú chung
export const getSurchargeNights = (basePrice, checkIn, checkOut) =>
    getStayBreakdown(basePrice, checkIn, checkOut).nights.filter((n) => n.rate > 1);

export const PRICE_RULE_TEXT =
    'Giá phòng tính theo từng đêm: Thứ 2 – Thứ 5 tính giá cơ bản; đêm Thứ 6, Thứ 7, Chủ nhật tính 120%; '
    + 'đêm lễ, Tết tính 150% (đêm lễ trùng cuối tuần chỉ tính theo giá lễ).';

const StayPriceBreakdown = ({ basePrice, checkIn, checkOut }) => {
    const breakdown = getStayBreakdown(basePrice, checkIn, checkOut);
    if (breakdown.nights.length === 0) return null;

    const raised = breakdown.nights.filter((n) => n.rate > 1);

    return (
        <div className="stay-price">
            <div className="stay-price-head">
                <span>Chi tiết giá theo đêm</span>
                <small>Giá cơ bản {formatPrice(breakdown.basePrice)} / đêm</small>
            </div>

            <ul className="stay-price-groups">
                {breakdown.groups.map((g) => (
                    <li key={g.kind} className={`stay-price-group kind-${g.kind.toLowerCase()}`}>
                        <div className="stay-price-group-main">
                            <span className="stay-price-tag">
                                {NIGHT_KIND_LABEL[g.kind]}{rateText(g.rate)}
                            </span>
                            <span className="stay-price-calc">
                                {g.nights.length} đêm × {formatPrice(g.unitPrice)}
                            </span>
                            <strong>{formatPrice(g.subtotal)}</strong>
                        </div>
                        <small className="stay-price-dates">
                            {g.nights.map((n) => n.label).join(' · ')}
                        </small>
                    </li>
                ))}
            </ul>

            <div className="stay-price-total">
                <span>Tiền phòng {breakdown.nights.length} đêm</span>
                <strong>{formatPrice(breakdown.total)}</strong>
            </div>

            {raised.length > 0 && (
                <div className="stay-price-note" role="note">
                    <strong>Vì sao giá tăng?</strong>
                    <ul>
                        {raised.map((n) => (
                            <li key={n.date}>
                                Đêm {n.label}: {n.reason} → {formatPrice(n.price)}
                            </li>
                        ))}
                    </ul>
                    <p>
                        Tổng phụ thu so với giá cơ bản: <b>+{formatPrice(breakdown.surcharge)}</b>. {PRICE_RULE_TEXT}
                    </p>
                </div>
            )}
        </div>
    );
};

export default StayPriceBreakdown;
