import React from 'react';
import { formatPrice } from '../data/services';
import { TAX_PERCENT, describeVoucher } from '../utils/bookingPayment';
import { formatBookingCode } from '../utils/orderStore';
import { formatDate } from '../utils/roomAvailability';
import '../styles/PaymentOrderSummary.css';

const PaymentOrderSummary = ({ order }) => {
    const { contact, rooms, services, voucher, discountAmount, total } = order;

    const roomTotal = rooms.reduce((sum, room) => sum + room.cost, 0);
    const serviceTotal = services.reduce((sum, srv) => sum + srv.cost, 0);
    const tax = total - (roomTotal + serviceTotal - discountAmount);

    return (
        <aside className="payment-card order-summary-card">
            <div className="summary-header">
                <h2 className="summary-title">Tổng kết đơn đặt phòng</h2>
                <p className="summary-sub">Dữ liệu từ trang đặt phòng trước đó.</p>
            </div>

            {/* Nhóm 1: Thông tin chung */}
            <div className="summary-group">
                <div className="summary-row">
                    <span>Khách hàng</span>
                    <strong>{contact.fullName}</strong>
                </div>
                <div className="summary-row">
                    <span>Mã đặt phòng</span>
                    <strong>{formatBookingCode(order)}</strong>
                </div>
                <div className="summary-row">
                    <span>Số khách</span>
                    <strong>{order.amountOfPeople} khách</strong>
                </div>
            </div>

            <div className="summary-divider"></div>

            {/* Nhóm 2: Từng phòng trong đơn */}
            {rooms.map((room, index) => (
                <React.Fragment key={room.id}>
                    <div className="summary-group">
                        <div className="summary-row">
                            <span>Phòng {index + 1}</span>
                            <strong>{room.name}</strong>
                        </div>
                        <div className="summary-row">
                            <span>Lưu trú</span>
                            <strong>{formatDate(room.checkIn)} — {formatDate(room.checkOut)}</strong>
                        </div>
                        <div className="summary-row">
                            <span>Số đêm</span>
                            <strong>{room.numberOfNight} đêm</strong>
                        </div>
                        <div className="summary-row">
                            <span>Đơn giá</span>
                            <strong className="summary-gold">{formatPrice(room.pricePerNight)} / đêm</strong>
                        </div>
                        <div className="summary-row">
                            <span>Thành tiền</span>
                            <strong>{formatPrice(room.cost)}</strong>
                        </div>
                    </div>

                    <div className="summary-divider"></div>
                </React.Fragment>
            ))}

            {/* Nhóm 3: Dịch vụ bổ sung */}
            {services.length > 0 && (
                <>
                    <div className="summary-group">
                        {services.map((srv) => (
                            <div className="summary-row" key={srv.serviceId}>
                                <span>{srv.serviceName} × {srv.quantity}</span>
                                <strong>{formatPrice(srv.cost)}</strong>
                            </div>
                        ))}
                    </div>

                    <div className="summary-divider"></div>
                </>
            )}

            {/* Nhóm 4: Chi phí cộng gộp & Voucher */}
            <div className="summary-group">
                <div className="summary-row">
                    <span>Tổng phòng</span>
                    <strong>{formatPrice(roomTotal)}</strong>
                </div>
                <div className="summary-row">
                    <span>Dịch vụ</span>
                    <strong>{formatPrice(serviceTotal)}</strong>
                </div>
                {voucher && (
                    <div className="summary-row">
                        <span>Voucher {voucher.voucherCode}</span>
                        <strong className="summary-gold">-{formatPrice(discountAmount)}</strong>
                    </div>
                )}
                <div className="summary-row">
                    <span>Thuế ({TAX_PERCENT}%)</span>
                    <strong>{formatPrice(tax)}</strong>
                </div>
            </div>

            <div className="summary-divider"></div>

            {/* Tổng thanh toán */}
            <div className="summary-total-row">
                <span>Tổng thanh toán</span>
                <strong className="summary-total-amount">{formatPrice(total)}</strong>
            </div>

            <p className="summary-footnote">
                {voucher && `${voucher.voucherCode}: ${describeVoucher(voucher)}. `}
                Tổng thanh toán đã bao gồm thuế.
            </p>
        </aside>
    );
};

export default PaymentOrderSummary;
