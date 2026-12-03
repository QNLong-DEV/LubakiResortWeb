import React from 'react';
import { formatDateTime } from '../utils/format';
import '../styles/OrderContactSection.css';

/*
 * Thông tin người đặt lưu trong đơn (Bookings.nameOfCustomer / phoneOfCustomer / emailOfCustomer).
 * Đây là thông tin tại thời điểm đặt (hoặc lần sửa đơn gần nhất), không đổi theo hồ sơ tài khoản sau này.
 */
const Field = ({ label, value }) => (
    <div className="order-contact-field">
        <span>{label}</span>
        <strong>{value || '—'}</strong>
    </div>
);

const OrderContactSection = ({ order }) => {
    const contact = order.contact || {};
    return (
        <section className="order-section-block order-contact">
            <div className="order-section-top">
                <h2 className="order-section-heading">Thông tin người đặt</h2>
            </div>

            <div className="order-contact-card">
                <div className="order-contact-grid">
                    <Field label="Họ và tên" value={contact.fullName} />
                    <Field label="Số điện thoại" value={contact.phone} />
                    <Field label="Email nhận thông báo" value={contact.email} />
                    <Field label="Số khách" value={order.amountOfPeople ? `${order.amountOfPeople} khách` : null} />
                    <Field label="Thời điểm đặt" value={formatDateTime(order.createdAt)} />
                    <Field label="Mã tài khoản đặt" value={order.accountId ? `KH-${order.accountId}` : null} />
                </div>
                <p className="order-contact-note">
                    {order.isModified
                        ? 'Thông tin được lưu theo lần sửa đơn gần nhất. '
                        : 'Thông tin được lưu tại thời điểm đặt đơn. '}
                    Đổi hồ sơ tài khoản sau này không làm thay đổi thông tin trong đơn; email xác nhận, phiếu thanh toán được gửi tới email ở trên.
                </p>
            </div>
        </section>
    );
};

export default OrderContactSection;
