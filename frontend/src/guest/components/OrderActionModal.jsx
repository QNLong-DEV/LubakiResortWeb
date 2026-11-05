import React, { useState } from 'react';
import '../styles/OrderActionModal.css';

const OrderActionModal = ({ modalType, room, orderCode, onClose, onConfirm = onClose }) => {
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');

    if (!modalType) return null;

    return (
        <div className="order-modal-backdrop" onClick={onClose}>
            <div
                className="order-modal-box"
                onClick={(e) => e.stopPropagation()}
            >
                {modalType === 'review' && (
                    <>
                        <h3 className="modal-heading">
                            Đánh giá {room?.name}
                        </h3>
                        <p className="modal-sub">
                            Chia sẻ trải nghiệm lưu trú của bạn tại Lubaki Resort
                        </p>
                        <div className="modal-stars">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    className={star <= rating ? 'star-active' : ''}
                                    onClick={() => setRating(star)}
                                >
                                    ★
                                </button>
                            ))}
                        </div>
                        <textarea
                            rows="4"
                            placeholder="Nhập nhận xét của bạn..."
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            className="modal-textarea"
                        />
                        <div className="modal-actions">
                            <button type="button" className="btn-modal-dark" onClick={onClose}>
                                Đóng
                            </button>
                            <button type="button" className="btn-modal-gold" onClick={onClose}>
                                Gửi đánh giá
                            </button>
                        </div>
                    </>
                )}

                {modalType === 'cancel' && (
                    <>
                        <h3 className="modal-heading">
                            Xác nhận hủy đơn {orderCode}
                        </h3>
                        <p className="modal-sub">
                            Bạn có chắc chắn muốn hủy đơn đặt phòng này không? Thao tác này không thể hoàn tác.
                        </p>
                        <div className="modal-actions">
                            <button type="button" className="btn-modal-dark" onClick={onClose}>
                                Quay lại
                            </button>
                            <button type="button" className="btn-modal-gold" onClick={onConfirm}>
                                Xác nhận hủy
                            </button>
                        </div>
                    </>
                )}

                {modalType === 'edit' && (
                    <>
                        <h3 className="modal-heading">
                            Thay đổi thông tin đơn {orderCode}
                        </h3>
                        <p className="modal-sub">
                            Vui lòng nhập yêu cầu thay đổi ngày lưu trú hoặc số lượng khách để lễ tân hỗ trợ.
                        </p>
                        <textarea
                            rows="3"
                            placeholder="Nhập nội dung cần thay đổi..."
                            className="modal-textarea"
                        />
                        <div className="modal-actions">
                            <button type="button" className="btn-modal-dark" onClick={onClose}>
                                Hủy
                            </button>
                            <button type="button" className="btn-modal-gold" onClick={onClose}>
                                Gửi yêu cầu
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default OrderActionModal;