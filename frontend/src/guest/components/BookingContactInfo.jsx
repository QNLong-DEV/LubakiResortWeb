import React from 'react';
import '../styles/BookingContactInfo.css';

const BookingContactInfo = ({ contact, setContact, amountOfPeople, setAmountOfPeople }) => {
    const handleChange = (e) => {
        const { name, value } = e.target;
        setContact((prev) => ({ ...prev, [name]: value }));
    };

    return (
        <section className="booking-card contact-card">
            <div className="booking-card-header">
                <div>
                    <h2 className="booking-card-title">Thông tin người đặt</h2>
                    <p className="booking-card-sub">
                        Sử dụng để liên hệ xác nhận và gửi hóa đơn
                    </p>
                </div>
                <div className="recipient-badge">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2">
                        <circle cx="12" cy="8" r="4" />
                        <path d="M4 20c0-4 4-6 8-6s8 2 8 6" />
                    </svg>
                    <span>Người nhận thông báo</span>
                </div>
            </div>

            <div className="contact-form-grid">
                <div className="contact-field-group">
                    <label>Tên người đặt</label>
                    <div className="contact-input-box">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2">
                            <circle cx="12" cy="8" r="4" />
                            <path d="M4 20c0-4 4-6 8-6s8 2 8 6" />
                        </svg>
                        <input
                            type="text"
                            name="fullName"
                            value={contact.fullName}
                            onChange={handleChange}
                        />
                    </div>
                </div>

                <div className="contact-field-group">
                    <label>Số điện thoại</label>
                    <div className="contact-input-box">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2">
                            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z" />
                        </svg>
                        <input
                            type="tel"
                            name="phone"
                            value={contact.phone}
                            onChange={handleChange}
                        />
                    </div>
                </div>

                <div className="contact-field-group">
                    <label>Email</label>
                    <div className="contact-input-box">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2">
                            <rect x="2" y="4" width="20" height="16" rx="2" />
                            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                        </svg>
                        <input
                            type="email"
                            name="email"
                            value={contact.email}
                            onChange={handleChange}
                        />
                    </div>
                </div>

                <div className="contact-field-group">
                    <label htmlFor="amount-of-people">Số khách</label>
                    <div className="contact-input-box">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2">
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                        </svg>
                        <input
                            id="amount-of-people"
                            type="number"
                            min="1"
                            step="1"
                            value={amountOfPeople}
                            onChange={(e) => setAmountOfPeople(e.target.value)}
                        />
                    </div>
                </div>
            </div>
        </section>
    );
};

export default BookingContactInfo;