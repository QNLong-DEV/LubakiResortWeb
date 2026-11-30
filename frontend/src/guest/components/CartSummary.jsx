import React from 'react';
import '../styles/CartSummary.css';

/*
 * Khung bên phải trang giỏ hàng: chỉ có 2 nút hành động.
 * - "Đặt phòng": chuyển sang form đặt phòng (BookingFormPage) kèm toàn bộ phòng trong giỏ.
 * - "Xóa giỏ hàng": xóa hết phòng trong giỏ (localStorage).
 * Giỏ trống thì khóa cả 2 nút.
 */
const CartSummary = ({ rooms, onCheckout, onClearCart }) => {
    const isEmpty = rooms.length === 0;

    return (
        <aside className="cart-summary-card">
            <div className="cart-summary-actions">
                <button type="button" className="btn-cart-checkout" disabled={isEmpty} onClick={onCheckout}>
                    Đặt phòng
                </button>
                <button type="button" className="btn-cart-cancel" disabled={isEmpty} onClick={onClearCart}>
                    Xóa giỏ hàng
                </button>
            </div>
        </aside>
    );
};

export default CartSummary;
