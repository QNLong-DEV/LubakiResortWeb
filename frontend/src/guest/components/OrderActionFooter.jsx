import React from 'react';
import '../styles/OrderActionFooter.css';

const OrderActionFooter = ({
    canPay,
    canRepay = false,
    canEdit,
    canCancel,
    cancelDisabledReason = '',
    onPay,
    onRepay,
    onEditOrder,
    onCancelOrder,
}) => {
    return (
        <div className="order-action-footer">
            {canPay && (
                <button type="button" className="btn-order-gold" onClick={onPay}>
                    Thanh toán
                </button>
            )}

            {/* UC18: đơn đã hết hạn giữ phòng */}
            {canRepay && (
                <button type="button" className="btn-order-gold" onClick={onRepay}>
                    Thanh toán lại
                </button>
            )}

            {canEdit && (
                <button
                    type="button"
                    className="btn-order-gold"
                    onClick={onEditOrder}
                >
                    Thay đổi thông tin đơn đặt phòng
                </button>
            )}

            <button
                type="button"
                className="btn-order-cancel"
                onClick={onCancelOrder}
                disabled={!canCancel}
                title={!canCancel ? cancelDisabledReason : 'Hủy đơn đặt phòng'}
            >
                <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#d4af37"
                    strokeWidth="2"
                >
                    <circle cx="12" cy="12" r="9" />
                    <line x1="5.7" y1="5.7" x2="18.3" y2="18.3" />
                </svg>
                <span>Hủy phòng</span>
            </button>
        </div>
    );
};

export default OrderActionFooter;