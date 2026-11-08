import React, { useState } from 'react';
import { getDisplayName, useCurrentUser } from '../utils/authStore';
import { getOrders, parseBookingCode } from '../utils/orderStore';
import '../styles/RoomDetailReviews.css';

const initialReviews = [
    {
        id: 1,
        stars: 4,
        comment:
            'Cảnh biển tuyệt đẹp, giường ngủ vô cùng thoải mái và nhân viên luôn đáp ứng mọi yêu cầu một cách chu đáo. Chúng tôi nhất định sẽ quay lại.',
        initials: 'NM',
        author: 'Nguyễn Minh',
        nights: 3,
    },
    {
        id: 2,
        stars: 5,
        comment:
            'Phòng rộng rãi, ban công lý tưởng để ngắm hoàng hôn và tiện nghi đáp ứng đầy đủ nhu cầu cho kỳ nghỉ cuối tuần thư thái của chúng tôi.',
        initials: 'LH',
        author: 'Linh Huỳnh',
        nights: 2,
    },
    {
        id: 3,
        stars: 4,
        comment:
            'Từ lúc nhận đến khi trả phòng, dịch vụ luôn tận tình, phòng sạch tinh tươm và khung cảnh biển khiến mỗi buổi sáng đều trở nên đặc biệt.',
        initials: 'AT',
        author: 'Anh Tuấn',
        nights: 1,
    },
];

const filterOptions = ['Tất cả', '5 sao', '4 sao', '3 sao', '2 sao', '1 sao'];

const unverifiedState = { status: 'idle', message: 'Chưa xác thực', stay: null };

// Backend chưa có API đánh giá nên tra cứu trong dữ liệu đơn của frontend
const verifyBookingCode = (code, roomCode, user) => {
    if (!code) {
        return { status: 'error', message: 'Vui lòng nhập mã đặt phòng.', stay: null };
    }
    if (!user) {
        return { status: 'error', message: 'Vui lòng đăng nhập để xác thực mã đặt phòng.', stay: null };
    }

    const order = getOrders().find(
        (item) => String(item.id) === parseBookingCode(code) && item.accountId === user.accountID
    );
    if (!order) {
        return { status: 'error', message: 'Không tìm thấy mã đặt phòng này trong tài khoản của bạn.', stay: null };
    }
    if (order.status !== 'CHECKED_OUT') {
        return {
            status: 'error',
            message: 'Chỉ có thể đánh giá sau khi kỳ lưu trú đã hoàn tất.',
            stay: null,
        };
    }

    const stay = order.rooms.find((room) => room.id === roomCode);
    if (!stay) {
        return { status: 'error', message: 'Đơn này không có kỳ lưu trú tại phòng đang xem.', stay: null };
    }

    return { status: 'verified', message: `Đã xác thực mã ${code}`, stay: { nights: stay.numberOfNight } };
};

const StarIcon = ({ filled, size = 14 }) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />
    </svg>
);

const renderStars = (count) => (
    <span className="review-stars" role="img" aria-label={`${count} trên 5 sao`}>
        {Array.from({ length: 5 }, (_, i) => (
            <StarIcon key={i} filled={i < count} />
        ))}
    </span>
);

const getInitials = (name) =>
    name.split(' ').filter(Boolean).slice(-2).map((word) => word[0].toUpperCase()).join('');

const RoomDetailReviews = ({ roomCode }) => {
    const user = useCurrentUser();
    const [reviews, setReviews] = useState(initialReviews);
    const [selectedFilter, setSelectedFilter] = useState('Tất cả');
    const [userRating, setUserRating] = useState(4);
    const [commentText, setCommentText] = useState('');
    const [commentError, setCommentError] = useState('');
    const [bookingCode, setBookingCode] = useState('');
    const [verification, setVerification] = useState(unverifiedState);
    const [isSubmitted, setIsSubmitted] = useState(false);

    // Điểm tổng quan luôn tính trên toàn bộ bình luận, không phụ thuộc bộ lọc
    const averageRating = reviews.length
        ? Math.round(reviews.reduce((sum, rev) => sum + rev.stars, 0) / reviews.length)
        : 0;

    // Lọc danh sách bình luận theo số sao
    const filteredReviews = reviews.filter((rev) => {
        if (selectedFilter === 'Tất cả') return true;
        const starNum = parseInt(selectedFilter[0], 10);
        return rev.stars === starNum;
    });

    const handleVerify = () => {
        setIsSubmitted(false);
        setVerification(verifyBookingCode(bookingCode.trim().toUpperCase(), roomCode, user));
    };

    const handleBookingCodeChange = (e) => {
        setBookingCode(e.target.value);
        // Đổi mã thì kết quả xác thực cũ không còn giá trị
        setVerification(unverifiedState);
    };

    const handleBookingCodeKeyDown = (e) => {
        // Enter trong ô mã chỉ xác thực, không gửi cả form
        if (e.key === 'Enter') {
            e.preventDefault();
            handleVerify();
        }
    };

    const handleCommentChange = (e) => {
        setCommentText(e.target.value);
        setCommentError('');
        setIsSubmitted(false);
    };

    const handleReviewSubmit = (e) => {
        e.preventDefault();

        const comment = commentText.trim();
        const isVerified = verification.status === 'verified';

        setCommentError(comment ? '' : 'Vui lòng nhập nội dung đánh giá.');
        if (!isVerified) {
            setVerification({
                status: 'error',
                message: 'Vui lòng xác thực mã đặt phòng trước khi gửi đánh giá.',
                stay: null,
            });
        }
        if (!comment || !isVerified) return;

        const newReview = {
            id: Date.now(),
            stars: userRating,
            comment,
            initials: getInitials(getDisplayName(user)),
            author: getDisplayName(user),
            nights: verification.stay.nights,
        };

        setReviews([newReview, ...reviews]);
        // Về bộ lọc Tất cả để đánh giá mới luôn hiển thị trong danh sách
        setSelectedFilter('Tất cả');
        setCommentText('');
        setBookingCode('');
        setVerification(unverifiedState);
        setIsSubmitted(true);
    };

    return (
        <section className="room-detail-reviews">
            {/* Tiêu đề phần đánh giá */}
            <div className="reviews-header">
                <h2 className="reviews-title serif-heading">Khách Hàng Nói Gì</h2>
                <p className="reviews-subtitle">
                    Du khách yêu thích tầm nhìn hướng biển, giường ngủ êm ái và dịch vụ tận tình,
                    mang đến những khoảnh khắc nghỉ dưỡng trọn vẹn.
                </p>
            </div>

            {/* Khung tổng quan đánh giá */}
            <div className="review-summary-card">
                <h3 className="summary-card-title">Tổng quan đánh giá</h3>
                <div className="summary-filter-row">
                    <span className="summary-subtext">Lọc theo số sao</span>
                    <div className="star-filter-pills">
                        {filterOptions.map((item) => (
                            <button
                                key={item}
                                type="button"
                                className={`star-pill ${selectedFilter === item ? 'active' : ''}`}
                                aria-pressed={selectedFilter === item}
                                onClick={() => setSelectedFilter(item)}
                            >
                                {item}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="summary-stats-grid">
                    <div className="summary-stat-box">
                        <div className="stat-score">{averageRating} / 5</div>
                        {renderStars(averageRating)}
                    </div>
                    <div className="summary-stat-box">
                        <span className="stat-count-label">Tổng số bình luận</span>
                        <div className="stat-count-value">{reviews.length} bình luận</div>
                    </div>
                </div>
            </div>

            {/* Danh sách thẻ bình luận */}
            <div className="reviews-list">
                {filteredReviews.length > 0 ? (
                    filteredReviews.map((item) => (
                        <div className="review-item-card" key={item.id}>
                            <div className="review-item-stars">{renderStars(item.stars)}</div>
                            <p className="review-item-comment">“{item.comment}”</p>
                            <div className="review-author-row">
                                <div className="author-avatar">{item.initials}</div>
                                <div className="author-meta">
                                    <h4>{item.author}</h4>
                                    <span>Đã lưu trú: {item.nights} đêm</span>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="reviews-empty">Chưa có đánh giá nào ở mức {selectedFilter}.</p>
                )}
            </div>

            {/* Form viết đánh giá của bạn */}
            <div className="write-review-section">
                <h2 className="write-review-heading serif-heading">Đánh Giá Của Bạn</h2>
                <p className="write-review-sub">
                    Chia sẻ trải nghiệm lưu trú để giúp du khách khác tự tin lên kế hoạch cho chuyến đi.
                </p>

                <form onSubmit={handleReviewSubmit} className="write-review-card" noValidate>
                    <div className="rating-select-row">
                        <div>
                            <h4>Đánh giá kỳ nghỉ</h4>
                            <span>Chọn số sao để chấm điểm</span>
                        </div>
                        <div className="interactive-stars">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    type="button"
                                    key={star}
                                    className="star-btn"
                                    aria-label={`Chấm ${star} sao`}
                                    aria-pressed={star === userRating}
                                    onClick={() => setUserRating(star)}
                                >
                                    <StarIcon filled={star <= userRating} size={18} />
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="review-form-group">
                        <label htmlFor="review-comment">Viết đánh giá</label>
                        <textarea
                            id="review-comment"
                            rows="5"
                            placeholder="Hãy chia sẻ về kỳ lưu trú, căn phòng, dịch vụ và điều gì khiến chuyến thăm của bạn đáng nhớ..."
                            value={commentText}
                            onChange={handleCommentChange}
                        />
                        {commentError && (
                            <p className="review-field-error" role="alert">
                                {commentError}
                            </p>
                        )}
                    </div>

                    <div className="stay-verify-block">
                        <div className="stay-verify-heading">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2" aria-hidden="true">
                                <path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z" />
                                <line x1="10" y1="10" x2="14" y2="10" />
                                <line x1="10" y1="14" x2="14" y2="14" />
                            </svg>
                            <div>
                                <label htmlFor="review-booking-code">Xác thực lưu trú</label>
                                <p className="stay-verify-helper">
                                    Nhập mã đặt phòng để xác minh bạn đã lưu trú tại phòng này. Mã cần khớp với tài khoản và kỳ lưu trú đã hoàn tất.
                                </p>
                            </div>
                        </div>

                        <div className="stay-verify-row">
                            <div className="stay-verify-input">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2" aria-hidden="true">
                                    <rect x="5" y="3" width="14" height="18" rx="2" />
                                    <line x1="9" y1="8" x2="15" y2="8" />
                                    <line x1="9" y1="12" x2="15" y2="12" />
                                    <line x1="9" y1="16" x2="13" y2="16" />
                                </svg>
                                <input
                                    id="review-booking-code"
                                    type="text"
                                    placeholder="Nhập mã đặt phòng"
                                    autoComplete="off"
                                    value={bookingCode}
                                    onChange={handleBookingCodeChange}
                                    onKeyDown={handleBookingCodeKeyDown}
                                />
                            </div>
                            <button type="button" className="btn-verify-stay" onClick={handleVerify}>
                                Xác Thực
                            </button>
                        </div>

                        <p className={`stay-verify-status ${verification.status}`} role="status">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                <circle cx="12" cy="12" r="10" />
                                {verification.status === 'verified' ? (
                                    <polyline points="8 12 11 15 16 9" />
                                ) : (
                                    <>
                                        <line x1="12" y1="11" x2="12" y2="16" />
                                        <line x1="12" y1="8" x2="12" y2="8" />
                                    </>
                                )}
                            </svg>
                            <span>{verification.message}</span>
                        </p>
                    </div>

                    <div className="review-submit-footer">
                        <span className={`submit-note ${isSubmitted ? 'success' : ''}`} role="status">
                            {isSubmitted
                                ? 'Cảm ơn bạn! Đánh giá đã được thêm vào danh sách phía trên.'
                                : 'Đánh giá của bạn sẽ giúp những du khách khác chọn được phòng phù hợp.'}
                        </span>
                        <button type="submit" className="btn-submit-review">
                            Gửi Đánh Giá
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
                                <path d="M22 2L11 13" />
                                <path d="M22 2l-7 20-4-9-9-4z" />
                            </svg>
                        </button>
                    </div>
                </form>
            </div>
        </section>
    );
};

export default RoomDetailReviews;
