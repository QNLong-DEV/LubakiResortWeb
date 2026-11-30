import React, { useEffect, useRef, useState } from 'react';
import '../styles/CartHeaderFilter.css';

/*
 * Thanh tiêu đề giỏ hàng: ô tìm theo tên / mã phòng và nút "Lọc phòng" mở menu chọn loại phòng.
 * typeOptions: [{ name, count }] các loại phòng đang có trong giỏ; selectedType '' = tất cả.
 */
const CartHeaderFilter = ({ searchTerm, setSearchTerm, typeOptions = [], selectedType = '', onSelectType }) => {
    const [open, setOpen] = useState(false);
    const filterRef = useRef(null);

    // Bấm ra ngoài hoặc nhấn Esc thì đóng menu
    useEffect(() => {
        if (!open) return undefined;
        const onClickOutside = (e) => {
            if (!filterRef.current?.contains(e.target)) setOpen(false);
        };
        const onKey = (e) => {
            if (e.key === 'Escape') setOpen(false);
        };
        document.addEventListener('mousedown', onClickOutside);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('mousedown', onClickOutside);
            document.removeEventListener('keydown', onKey);
        };
    }, [open]);

    const choose = (type) => {
        onSelectType?.(type);
        setOpen(false);
    };

    const totalRooms = typeOptions.reduce((sum, option) => sum + option.count, 0);

    return (
        <section className="cart-header-bar">
            <div className="cart-title-group">
                <h1 className="cart-main-title">Giỏ hàng đặt phòng</h1>
                <p className="cart-subtitle">
                    Các phòng bạn đang quan tâm. Phòng chưa được giữ chỗ cho đến khi bạn bấm thanh toán ở bước đặt phòng.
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

                <div className="cart-filter" ref={filterRef}>
                <button
                    type="button"
                    className={`cart-filter-btn ${selectedType ? 'is-active' : ''}`}
                    onClick={() => setOpen((prev) => !prev)}
                    aria-haspopup="listbox"
                    aria-expanded={open}
                >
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
                    <span>{selectedType || 'Lọc phòng'}</span>
                    <span className="cart-filter-caret" aria-hidden="true">▾</span>
                </button>

                {open && (
                    <ul className="cart-filter-menu" role="listbox" aria-label="Lọc theo loại phòng">
                        <li className="cart-filter-menu-title">Loại phòng</li>
                        <li>
                            <button
                                type="button"
                                role="option"
                                aria-selected={!selectedType}
                                className={`cart-filter-option ${!selectedType ? 'is-selected' : ''}`}
                                onClick={() => choose('')}
                            >
                                <span>Tất cả loại phòng</span>
                                <span className="cart-filter-count">{totalRooms}</span>
                            </button>
                        </li>
                        {typeOptions.map((option) => (
                            <li key={option.name}>
                                <button
                                    type="button"
                                    role="option"
                                    aria-selected={selectedType === option.name}
                                    className={`cart-filter-option ${selectedType === option.name ? 'is-selected' : ''}`}
                                    onClick={() => choose(option.name)}
                                >
                                    <span>{option.name}</span>
                                    <span className="cart-filter-count">{option.count}</span>
                                </button>
                            </li>
                        ))}
                        {typeOptions.length === 0 && <li className="cart-filter-empty">Giỏ hàng chưa có phòng.</li>}
                    </ul>
                )}
                </div>
            </div>
        </section>
    );
};

export default CartHeaderFilter;