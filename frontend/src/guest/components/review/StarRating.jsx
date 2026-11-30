import React from 'react';

const StarIcon = ({ filled, size }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />
    </svg>
);

/**
 * Hiện số sao (value), hoặc cho chọn sao khi có onChange.
 * Khi chọn: dùng được cả bằng bàn phím (Tab tới sao rồi Enter / Space).
 */
const StarRating = ({ value, onChange, size = 16 }) => {
    const rounded = Math.round(value);

    if (!onChange) {
        return (
            <span className="rv-stars" role="img" aria-label={`${value} trên 5 sao`}>
                {[1, 2, 3, 4, 5].map((star) => <StarIcon key={star} filled={star <= rounded} size={size} />)}
            </span>
        );
    }

    return (
        <span className="rv-stars rv-stars-input" role="radiogroup" aria-label="Chọn số sao">
            {[1, 2, 3, 4, 5].map((star) => (
                <button
                    key={star}
                    type="button"
                    role="radio"
                    aria-checked={star === value}
                    aria-label={`${star} sao`}
                    className="rv-star-btn"
                    onClick={() => onChange(star)}
                >
                    <StarIcon filled={star <= value} size={size} />
                </button>
            ))}
        </span>
    );
};

export default StarRating;
