import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StarRating from './review/StarRating';
import { fetchRoomReviews } from '../api/reviewApi';
import { getErrorMessage } from '../api/client';
import { useCurrentUser } from '../utils/authStore';
import { formatDate } from '../utils/format';
import '../styles/RoomDetailReviews.css';
import '../styles/Review.css';

// Bộ lọc: null = tất cả, 5..1 = đúng số sao
const FILTERS = [null, 5, 4, 3, 2, 1];

const getInitials = (name) =>
    name.split(' ').filter(Boolean).slice(-2).map((word) => word[0].toUpperCase()).join('');

/**
 * Đánh giá của một phòng (GET /api/rooms/{roomId}/reviews): điểm trung bình, số đánh giá theo
 * từng mức sao, danh sách mới nhất trước (mỗi lần 5 đánh giá, bấm "Xem thêm" để tải tiếp).
 * Viết đánh giá ở trang Lịch sử đánh giá / chi tiết đơn, nơi hệ thống biết khách đã ở phòng nào.
 */
const RoomDetailReviews = ({ roomId }) => {
    const user = useCurrentUser();
    const [stars, setStars] = useState(null);
    const [summary, setSummary] = useState(null); // { average, total, distribution }
    const [reviews, setReviews] = useState([]);
    const [page, setPage] = useState(0);
    const [hasMore, setHasMore] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const load = useCallback(async (nextPage, filter) => {
        setLoading(true);
        setError('');
        try {
            const data = await fetchRoomReviews(roomId, { stars: filter, page: nextPage });
            setSummary({ average: data.average, total: data.total, distribution: data.distribution });
            // Trang đầu thay danh sách; trang sau nối thêm (bỏ trùng phòng khi có đánh giá mới chen vào)
            setReviews((prev) => (nextPage === 0
                ? data.reviews
                : [...prev, ...data.reviews.filter((r) => !prev.some((p) => p.id === r.id))]));
            setPage(data.page);
            setHasMore(data.hasMore);
        } catch (err) {
            setError(getErrorMessage(err, 'Không tải được đánh giá.'));
        } finally {
            setLoading(false);
        }
    }, [roomId]);

    useEffect(() => {
        load(0, stars);
    }, [load, stars]);

    const countOf = (star) => summary?.distribution?.[star] ?? 0;
    const filterLabel = (star) => (star == null ? 'Tất cả' : `${star} sao`);

    return (
        <section className="room-detail-reviews">
            <div className="reviews-header">
                <h2 className="reviews-title serif-heading">Khách Hàng Nói Gì</h2>
                <p className="reviews-subtitle">
                    Đánh giá thật từ những khách đã lưu trú tại phòng này.
                </p>
            </div>

            {/* Khung tổng quan đánh giá */}
            <div className="review-summary-card">
                <h3 className="summary-card-title">Tổng quan đánh giá</h3>
                <div className="summary-filter-row">
                    <span className="summary-subtext">Lọc theo số sao</span>
                    <div className="star-filter-pills">
                        {FILTERS.map((star) => (
                            <button
                                key={filterLabel(star)}
                                type="button"
                                className={`star-pill ${stars === star ? 'active' : ''}`}
                                aria-pressed={stars === star}
                                onClick={() => setStars(star)}
                            >
                                {filterLabel(star)}{star != null && summary ? ` (${countOf(star)})` : ''}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="summary-stats-grid">
                    <div className="summary-stat-box">
                        <div className="stat-score">{summary ? summary.average.toFixed(1) : '0.0'} / 5</div>
                        <StarRating value={summary?.average ?? 0} size={14} />
                    </div>
                    <div className="summary-stat-box">
                        <span className="stat-count-label">Tổng số đánh giá</span>
                        <div className="stat-count-value">{summary?.total ?? 0} đánh giá</div>
                    </div>
                </div>
            </div>

            {/* Danh sách đánh giá */}
            <div className="reviews-list">
                {error && <p className="reviews-empty">{error}</p>}
                {!error && reviews.map((item) => (
                    <div className="review-item-card" key={item.id}>
                        <div className="review-item-stars">
                            <StarRating value={item.rating} size={14} />
                            {item.edited && <span className="rv-edited">Đã chỉnh sửa</span>}
                        </div>
                        {item.comment && <p className="review-item-comment">“{item.comment}”</p>}
                        <div className="review-author-row">
                            <div className="author-avatar">{getInitials(item.reviewerName)}</div>
                            <div className="author-meta">
                                <h4>{item.reviewerName}</h4>
                                <span>Đã lưu trú: {item.numberOfNight} đêm · {formatDate(item.createdAt)}</span>
                            </div>
                        </div>
                    </div>
                ))}
                {!error && !loading && reviews.length === 0 && (
                    <p className="reviews-empty">
                        {stars == null ? 'Phòng này chưa có đánh giá nào.' : `Chưa có đánh giá nào ở mức ${stars} sao.`}
                    </p>
                )}
            </div>

            {loading && <p className="reviews-empty">Đang tải đánh giá...</p>}
            {!loading && hasMore && (
                <div className="rv-more-row">
                    <button type="button" className="rv-btn-dark" onClick={() => load(page + 1, stars)}>Xem thêm đánh giá</button>
                </div>
            )}

            {/* Viết đánh giá ở trang Lịch sử đánh giá (không cần tự nhập mã đặt phòng) */}
            <div className="write-review-section">
                <h2 className="write-review-heading serif-heading">Đánh Giá Của Bạn</h2>
                <p className="write-review-sub">
                    Bạn đã lưu trú tại phòng này? Sau khi trả phòng, bạn có thể đánh giá từng phòng trong{' '}
                    {user
                        ? <Link to="/reviews" className="rv-inline-link">Lịch sử đánh giá</Link>
                        : <><Link to="/login" className="rv-inline-link">đăng nhập</Link> rồi vào Lịch sử đánh giá</>}
                    .
                </p>
            </div>
        </section>
    );
};

export default RoomDetailReviews;
