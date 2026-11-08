import React from 'react';
import { formatPrice } from '../data/services';
import { getRoomCost } from '../utils/bookingPayment';
import { HOLD_MINUTES } from '../utils/orderStore';
import '../styles/CartSummary.css';

const CartSummary = ({ rooms, totalAmount, onCheckout, onClearCart }) => {
    return (
        <aside className="cart-summary-card">
            {/* <div className="cart-summary-header">
                <h2 className="cart-summary-title">Tóm tắt giỏ hàng</h2>
                <p className="cart-summary-sub">
                    Tạm tính tiền phòng, chưa gồm dịch vụ, voucher và thuế.
                </p>
            </div> */}

            {/* Danh sách chi phí từng phòng
            <div className="cart-summary-items">
                {rooms.map((room) => (
                    <div className="cart-summary-row" key={room.id}>
                        <span>{room.name}</span>
                        <strong>{formatPrice(getRoomCost(room))}</strong>
                    </div>
                ))}
            </div> */}

            {/* <div className="cart-summary-divider"></div>

            <div className="cart-summary-total">
                <span>Tạm tính</span>
                <strong className="cart-total-value">{formatPrice(totalAmount)}</strong>
            </div> */}

            {/* Lưu ý về việc giữ phòng */}
            <div className="cart-hold-alert">
                <div className="hold-alert-top">
                    <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#8a7230"
                        strokeWidth="2"
                    >
                        <circle cx="12" cy="13" r="8" />
                        <path d="M12 9v4l2 2" />
                        <path d="M5 3 2 6" />
                        <path d="m22 6-3-3" />
                    </svg>
                    <strong>Phòng trong giỏ chưa được giữ chỗ</strong>
                </div>
                <p className="hold-alert-desc">
                    Phòng chỉ được giữ trong {HOLD_MINUTES} phút kể từ khi bạn bấm thanh toán ở bước đặt phòng.
                </p>
            </div>

            {/* Nút hành động */}
            <div className="cart-summary-actions">
                <button
                    type="button"
                    className="btn-cart-checkout"
                    disabled={rooms.length === 0}
                    onClick={onCheckout}
                >
                    Đặt phòng
                </button>
                <button
                    type="button"
                    className="btn-cart-cancel"
                    disabled={rooms.length === 0}
                    onClick={onClearCart}
                >
                    Xóa giỏ hàng
                </button>
            </div>
        </aside>
    );
};

export default CartSummary;
