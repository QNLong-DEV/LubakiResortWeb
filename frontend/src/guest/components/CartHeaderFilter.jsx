import React from 'react';
import '../styles/CartHeaderFilter.css';

const CartHeaderFilter = ({ searchTerm, setSearchTerm }) => {
    return (
        <section className="cart-header-bar">
            <div className="cart-title-group">
                <h1 className="cart-main-title">Giỏ hàng đặt phòng</h1>
                <p className="cart-subtitle">
                    Đơn đặt phòng của bạn vẫn còn thời hạn giữ phòng. Vui lòng hoàn tất thanh toán trong 15 phút để giữ chỗ.
                </p>
            </div>

            <div className="cart-actions-group">
                <div className="cart-search-box">
                    <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#d4af37"
                        strokeWidth="2"
                    >
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                    <input
                        type="text"
                        placeholder="Tìm kiếm phòng..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <button type="button" className="cart-filter-btn">
                    <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#d4af37"
                        strokeWidth="2"
                    >
                        <line x1="4" y1="8" x2="20" y2="8" />
                        <line x1="4" y1="16" x2="20" y2="16" />
                        <circle cx="9" cy="8" r="2" fill="#161616" />
                        <circle cx="15" cy="16" r="2" fill="#161616" />
                    </svg>
                    <span>Lọc phòng</span>
                </button>
            </div>
        </section>
    );
};

export default CartHeaderFilter;