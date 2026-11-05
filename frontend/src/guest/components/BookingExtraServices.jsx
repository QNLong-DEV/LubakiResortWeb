import React, { useCallback, useState } from 'react';
import ServicePickerModal from './ServicePickerModal';
import { formatPrice } from '../data/services';
import { getServiceCost, getServiceQuantity, toBookingService } from '../utils/bookingPayment';
import '../styles/BookingExtraServices.css';

const BookingExtraServices = ({ services, setServices }) => {
    const [isPickerOpen, setIsPickerOpen] = useState(false);

    const handleClosePicker = useCallback(() => setIsPickerOpen(false), []);

    const handleAddServices = (selectedServices) => {
        setServices((prev) => [
            ...prev,
            ...selectedServices.map((service) => toBookingService(service, 1)),
        ]);
        setIsPickerOpen(false);
    };

    const handleRemoveService = (serviceId) => {
        setServices((prev) => prev.filter((srv) => srv.serviceId !== serviceId));
    };

    const handleQuantityChange = (serviceId, quantity) => {
        setServices((prev) =>
            prev.map((srv) => (srv.serviceId === serviceId ? { ...srv, quantity } : srv))
        );
    };

    // Database yêu cầu quantity là số nguyên lớn hơn 0, nên chuẩn hóa khi rời ô nhập
    const handleQuantityBlur = (srv) => {
        const quantity = Math.max(parseInt(srv.quantity, 10) || 1, 1);
        handleQuantityChange(srv.serviceId, String(quantity));
    };

    const sectionHeader = (
        <div className="booking-card-header">
            <div>
                <h2 className="booking-card-title">Dịch vụ bổ sung</h2>
                <p className="booking-card-sub">
                    Chọn thêm dịch vụ và chi phí phát sinh
                </p>
            </div>
            <button
                type="button"
                className="btn-outline-add"
                onClick={() => setIsPickerOpen(true)}
            >
                <span>+</span> Thêm dịch vụ
            </button>
        </div>
    );

    return (
        <div className="booking-services-wrapper">
            {/* Giữ tiêu đề và nút thêm dịch vụ khi khách đã hủy hết dịch vụ */}
            {services.length === 0 && (
                <section className="booking-card service-section-card">
                    {sectionHeader}
                    <p className="booking-services-empty">Chưa có dịch vụ bổ sung nào trong đơn.</p>
                </section>
            )}

            {services.map((srv, index) => {
                return (
                    <section className="booking-card service-section-card" key={srv.serviceId}>
                        {index === 0 && sectionHeader}

                        <div className="service-cancel-row">
                            <button
                                type="button"
                                className="btn-cancel-orange"
                                onClick={() => handleRemoveService(srv.serviceId)}
                            >
                                Hủy
                            </button>
                        </div>

                        <div className="service-form-grid">
                            <div className="service-field-group">
                                <label htmlFor={`service-name-${srv.serviceId}`}>Tên dịch vụ</label>
                                <div className="service-input-box">
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2">
                                        <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                                        <line x1="7" y1="7" x2="7.01" y2="7" />
                                    </svg>
                                    <input
                                        id={`service-name-${srv.serviceId}`}
                                        type="text"
                                        value={srv.serviceName}
                                        readOnly
                                    />
                                </div>
                            </div>

                            <div className="service-field-group">
                                <label htmlFor={`service-quantity-${srv.serviceId}`}>Số lượng</label>
                                <div className="service-input-box">
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2">
                                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                        <circle cx="9" cy="7" r="4" />
                                        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                                        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                                    </svg>
                                    <input
                                        id={`service-quantity-${srv.serviceId}`}
                                        type="number"
                                        min="1"
                                        step="1"
                                        value={srv.quantity}
                                        onChange={(e) => handleQuantityChange(srv.serviceId, e.target.value)}
                                        onBlur={() => handleQuantityBlur(srv)}
                                    />
                                </div>
                            </div>

                            <div className="service-cost-box">
                                <span className="cell-label">Chi phí dịch vụ</span>
                                <div className="service-cost-row">
                                    <strong className="gold-text">
                                        {formatPrice(getServiceCost(srv))}
                                    </strong>
                                    <span className="service-cost-detail">
                                        {formatPrice(srv.unitPrice)} × {getServiceQuantity(srv)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </section>
                );
            })}

            {isPickerOpen && (
                <ServicePickerModal
                    addedServiceIds={services.map((srv) => srv.serviceId)}
                    onConfirm={handleAddServices}
                    onClose={handleClosePicker}
                />
            )}
        </div>
    );
};

export default BookingExtraServices;
