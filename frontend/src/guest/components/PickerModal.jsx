import React, { useEffect, useRef } from 'react';
import '../styles/PickerModal.css';

// Khung popup dùng chung cho thêm phòng và thêm dịch vụ
const PickerModal = ({
    title,
    subtitle,
    searchLabel,
    searchPlaceholder,
    searchTerm,
    onSearchChange,
    filterOptions,
    selectedFilter,
    onFilterChange,
    selectedCount,
    countUnit,
    emptyMessage,
    onConfirm,
    onClose,
    children,
}) => {
    // Ghi nhớ lúc render, vì autoFocus của ô tìm kiếm chạy trước useEffect
    const previouslyFocusedRef = useRef(document.activeElement);

    useEffect(() => {
        const previouslyFocused = previouslyFocusedRef.current;
        const previousOverflow = document.body.style.overflow;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };

        // Khóa cuộn trang phía sau trong lúc popup đang mở
        document.body.style.overflow = 'hidden';
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener('keydown', handleKeyDown);
            previouslyFocused?.focus?.();
        };
    }, [onClose]);

    const hasItems = React.Children.count(children) > 0;

    return (
        <div className="picker-backdrop" onClick={onClose}>
            <div
                className="picker-box"
                role="dialog"
                aria-modal="true"
                aria-labelledby="picker-title"
                onClick={(e) => e.stopPropagation()}
            >
                <header className="picker-header">
                    <div>
                        <h2 id="picker-title" className="picker-title">
                            {title}
                        </h2>
                        <p className="picker-sub">{subtitle}</p>
                    </div>
                    <button
                        type="button"
                        className="picker-close"
                        aria-label="Đóng"
                        onClick={onClose}
                    >
                        ✕
                    </button>
                </header>

                <div className="picker-tools">
                    <div className="picker-search">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2" aria-hidden="true">
                            <circle cx="11" cy="11" r="8" />
                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                        </svg>
                        <input
                            type="text"
                            placeholder={searchPlaceholder}
                            aria-label={searchLabel}
                            autoFocus
                            value={searchTerm}
                            onChange={(e) => onSearchChange(e.target.value)}
                        />
                    </div>
                    <div className="picker-types">
                        {filterOptions.map((option) => (
                            <button
                                key={option.value}
                                type="button"
                                className={`picker-type ${selectedFilter === option.value ? 'active' : ''}`}
                                aria-pressed={selectedFilter === option.value}
                                onClick={() => onFilterChange(option.value)}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="picker-list">
                    {hasItems ? children : <p className="picker-empty">{emptyMessage}</p>}
                </div>

                <footer className="picker-footer">
                    <span className="picker-count" role="status">
                        Đã chọn <strong>{selectedCount}</strong> {countUnit}
                    </span>
                    <div className="picker-actions">
                        <button type="button" className="picker-cancel" onClick={onClose}>
                            Hủy
                        </button>
                        <button
                            type="button"
                            className="picker-confirm"
                            disabled={selectedCount === 0}
                            onClick={onConfirm}
                        >
                            Thêm vào đơn
                        </button>
                    </div>
                </footer>
            </div>
        </div>
    );
};

export default PickerModal;
