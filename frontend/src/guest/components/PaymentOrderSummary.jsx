import React from 'react';
import { TAX_PERCENT } from '../utils/bookingPayment';
import { formatDate, formatPrice } from '../utils/format';
import { formatBookingCode, getOrderCosts } from '../utils/bookingFormat';
import '../styles/PaymentOrderSummary.css';

/*
 * Tóm tắt đơn ở trang thanh toán: khách, mã đơn, từng phòng, dịch vụ, voucher, thuế, tổng tiền.
 * order lấy từ API (toOrderView), mọi số tiền đều do backend tính.
 */
const PaymentOrderSummary = ({ order }) => {
    const { contact, rooms, services, voucherCode, discountAmount, total } = order;
    const { roomTotal, serviceTotal, tax } = getOrderCosts(order);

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
                <React.Fragment key={room.detailId ?? room.id}>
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
                {voucherCode && (
                    <div className="summary-row">
                        <span>Voucher {voucherCode}</span>
                        <strong className="summary-gold">{Number(discountAmount) > 0 && '-'}{formatPrice(discountAmount)}</strong>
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
                Tổng thanh toán đã bao gồm thuế.
            </p>
        </aside>
    );
};

export default PaymentOrderSummary;
