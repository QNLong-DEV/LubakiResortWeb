import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import StarRating from '../components/review/StarRating';
import ReviewFormModal from '../components/review/ReviewFormModal';
import { fetchMyReviews, fetchPendingReviews } from '../api/reviewApi';
import { getErrorMessage } from '../api/client';
import { useCurrentUser } from '../utils/authStore';
import { formatDate, formatDateTime } from '../utils/format';
import '../styles/Review.css';

/**
 * Lịch sử đánh giá (UC25): tab "Chờ đánh giá" (phòng thuộc đơn đã trả phòng chưa đánh giá)
 * và tab "Đã đánh giá" (sửa được, UC26). Viết đánh giá mới (UC24) cũng bắt đầu từ đây.
 */
const ReviewHistoryPage = () => {
    const user = useCurrentUser();
    const [tab, setTab] = useState('pending');
    const [pending, setPending] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [modal, setModal] = useState(null); // { target, review? }

    const load = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const [pendingList, myReviews] = await Promise.all([
                fetchPendingReviews(user.accountID),
                fetchMyReviews(user.accountID),
            ]);
            setPending(pendingList);
            setReviews(myReviews);
        } catch (err) {
            setError(getErrorMessage(err, 'Không tải được lịch sử đánh giá.'));
        } finally {
            setLoading(false);
        }
    }, [user.accountID]);

    useEffect(() => {
        load();
    }, [load]);

    const openCreate = (item) => setModal({ target: item });
    const openEdit = (review) => setModal({ target: review, review });

    // Lưu xong: viết mới thì chuyển sang tab "Đã đánh giá"
    const handleSaved = () => {
        if (!modal.review) setTab('done');
        load();
    };

    // UC27: xóa xong thì phòng quay lại tab "Chờ đánh giá"
    const handleDeleted = () => {
        setTab('pending');
        load();
    };

    return (
        <div className="rv-page">
            <Navbar />
            <main className="rv-container">
                <h1 className="rv-page-title">Lịch sử đánh giá</h1>
                <p className="rv-page-sub">
                    Đánh giá từng phòng sau khi trả phòng. Mỗi phòng trong một đơn được đánh giá một lần và có thể sửa lại bất cứ lúc nào.
                </p>

                <div className="rv-tabs" role="tablist">
                    <button type="button" role="tab" aria-selected={tab === 'pending'}
                        className={`rv-tab ${tab === 'pending' ? 'active' : ''}`} onClick={() => setTab('pending')}>
                        Chờ đánh giá<span className="rv-tab-count">{pending.length}</span>
                    </button>
                    <button type="button" role="tab" aria-selected={tab === 'done'}
                        className={`rv-tab ${tab === 'done' ? 'active' : ''}`} onClick={() => setTab('done')}>
                        Đã đánh giá<span className="rv-tab-count">{reviews.length}</span>
                    </button>
                </div>

                {loading && <p className="rv-state">Đang tải...</p>}
                {!loading && error && (
                    <p className="rv-state error">
                        {error} <button type="button" className="rv-link-btn" onClick={load}>Thử lại</button>
                    </p>
                )}

                {!loading && !error && tab === 'pending' && (
                    pending.length === 0 ? (
                        <p className="rv-empty">Không có phòng nào chờ đánh giá. Phòng sẽ hiện ở đây sau khi bạn trả phòng.</p>
                    ) : (
                        <div className="rv-list">
                            {pending.map((item) => (
                                <article key={item.bookingDetailId} className="rv-card">
                                    <div className="rv-card-main">
                                        <p className="rv-card-room">{item.roomLabel}</p>
                                        <p className="rv-card-meta">
                                            <Link to={`/bookings/${item.bookingId}`} className="rv-inline-link">Đơn {item.bookingCode}</Link>
                                            {' · '}{formatDate(item.checkIn)} – {formatDate(item.checkOut)} · {item.numberOfNight} đêm
                                        </p>
                                    </div>
                                    <div className="rv-card-side">
                                        <button type="button" className="rv-btn-gold" onClick={() => openCreate(item)}>Đánh giá ngay</button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )
                )}

                {!loading && !error && tab === 'done' && (
                    reviews.length === 0 ? (
                        <p className="rv-empty">Bạn chưa viết đánh giá nào.</p>
                    ) : (
                        <div className="rv-list">
                            {reviews.map((review) => (
                                <article key={review.id} className="rv-card">
                                    <div className="rv-card-main">
                                        <p className="rv-card-room">{review.roomLabel}</p>
                                        <p className="rv-card-meta">
                                            <Link to={`/bookings/${review.bookingId}`} className="rv-inline-link">Đơn {review.bookingCode}</Link>
                                            {' · '}{formatDate(review.checkIn)} – {formatDate(review.checkOut)} · {review.numberOfNight} đêm
                                        </p>
                                        <StarRating value={review.rating} size={15} />
                                        {review.edited && <span className="rv-edited">Đã chỉnh sửa</span>}
                                        <p className={`rv-card-comment ${review.comment ? '' : 'empty'}`}>
                                            {review.comment || 'Không có nhận xét.'}
                                        </p>
                                    </div>
                                    <div className="rv-card-side">
                                        <span className="rv-card-date">
                                            Viết lúc {formatDateTime(review.createdAt)}
                                            {review.edited && <><br />Sửa lúc {formatDateTime(review.updatedAt)}</>}
                                        </span>
                                        <button type="button" className="rv-btn-dark" onClick={() => openEdit(review)}>Sửa</button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )
                )}
            </main>

            {modal && (
                <ReviewFormModal
                    accountId={user.accountID}
                    target={modal.target}
                    review={modal.review}
                    onClose={() => setModal(null)}
                    onSaved={handleSaved}
                    onDeleted={handleDeleted}
                />
            )}
        </div>
    );
};

export default ReviewHistoryPage;
