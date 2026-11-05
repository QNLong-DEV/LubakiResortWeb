import React from 'react';
import { formatPrice } from '../data/services';
import {
    TAX_PERCENT,
    describeVoucher,
    getRoomCost,
    getServiceCost,
    getServiceQuantity,
} from '../utils/bookingPayment';
import { countNights, formatDate } from '../utils/roomAvailability';
import '../styles/PaymentOrderSummary.css';

const PaymentOrderSummary = ({ order, totals }) => {
    const { contact, rooms, services, voucher } = order;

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
                    <strong>LUBAKI-DM-001234</strong>
                </div>
            </div>

            <div className="summary-divider"></div>

            {/* Nhóm 2: Từng phòng trong đơn */}
            {rooms.map((room, index) => (
                <React.Fragment key={room.id}>
                    <div className="summary-group">
                        <div className="summary-row">
                            <span>Phòng {index + 1}</span>
                            <strong>{room.id} - {room.name}</strong>
                        </div>
                        <div className="summary-row">
                            <span>Lưu trú</span>
                            <strong>{formatDate(room.checkIn)} — {formatDate(room.checkOut)}</strong>
                        </div>
                        <div className="summary-row">
                            <span>Số đêm</span>
                            <strong>{countNights(room.checkIn, room.checkOut)} đêm</strong>
                        </div>
                        <div className="summary-row">
                            <span>Đơn giá</span>
                            <strong className="summary-gold">{formatPrice(room.pricePerNight)} / đêm</strong>
                        </div>
                        <div className="summary-row">
                            <span>Thành tiền</span>
                            <strong>{formatPrice(getRoomCost(room))}</strong>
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
                                <span>{srv.serviceName} × {getServiceQuantity(srv)}</span>
                                <strong>{formatPrice(getServiceCost(srv))}</strong>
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
                    <strong>{formatPrice(totals.roomTotal)}</strong>
                </div>
                <div className="summary-row">
                    <span>Dịch vụ</span>
                    <strong>{formatPrice(totals.serviceTotal)}</strong>
                </div>
                {voucher && (
                    <div className="summary-row">
                        <span>Voucher {voucher.voucherCode}</span>
                        <strong className="summary-gold">-{formatPrice(totals.discount)}</strong>
                    </div>
                )}
                <div className="summary-row">
                    <span>Thuế ({TAX_PERCENT}%)</span>
                    <strong>{formatPrice(totals.tax)}</strong>
                </div>
            </div>

            <div className="summary-divider"></div>

            {/* Tổng thanh toán */}
            <div className="summary-total-row">
                <span>Tổng thanh toán</span>
                <strong className="summary-total-amount">{formatPrice(totals.total)}</strong>
            </div>

            <p className="summary-footnote">
                {voucher && `${voucher.voucherCode}: ${describeVoucher(voucher)}. `}
                Tổng thanh toán đã bao gồm thuế.
            </p>
        </aside>
    );
};

export default PaymentOrderSummary;
