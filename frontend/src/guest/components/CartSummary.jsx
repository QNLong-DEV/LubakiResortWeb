import React from 'react';
import '../styles/CartSummary.css';

const CartSummary = ({ rooms, timeRemaining, onClearCart }) => {
    const totalPrice = rooms.reduce((sum, item) => sum + item.price, 0);
    const formattedTotal =
        totalPrice > 0
            ? `${totalPrice.toLocaleString('vi-VN')}đ`
            : '0đ';

    return (
        <aside className="cart-summary-card">
            <div className="cart-summary-header">
                <h2 className="cart-summary-title">Tóm tắt thanh toán</h2>
                <p className="cart-summary-sub">
                    Giá đã bao gồm thuế và phí dịch vụ.
                </p>
            </div>

            {/* Danh sách chi phí từng phòng */}
            <div className="cart-summary-items">
                {rooms.map((room) => (
                    <div className="cart-summary-row" key={room.id}>
                        <span>{room.roomName}</span>
                        <strong>{room.priceFormatted}</strong>
                    </div>
                ))}
            </div>

            <div className="cart-summary-divider"></div>

            {/* Tổng thanh toán */}
            <div className="cart-summary-total">
                <span>Tổng thanh toán</span>
                <strong className="cart-total-value">{formattedTotal}</strong>
            </div>

            {/* Khung lưu ý thời gian giữ phòng */}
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
                    <strong>Còn lại {timeRemaining} để thanh toán</strong>
                </div>
                <p className="hold-alert-desc">
                    Phòng được giữ trong 15 phút từ khi tạo đơn. Hết hạn, phòng sẽ được giải phóng.
                </p>
            </div>

            {/* Nút hành động */}
            <div className="cart-summary-actions">
                <button type="button" className="btn-cart-checkout">
                    Đặt phòng
                </button>
                <button
                    type="button"
                    className="btn-cart-cancel"
                    onClick={onClearCart}
                >
                    Hủy đặt phòng
                </button>
            </div>
        </aside>
    );
};

export default CartSummary;