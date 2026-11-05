import React, { useState } from 'react';
import '../styles/OrderCostSection.css';

const OrderCostSection = ({
    title,
    searchPlaceholder = 'Tìm kiếm...',
    showSearch = true,
    items,
}) => {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredItems = items.filter(
        (item) =>
            item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.id.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <section className="order-cost-section">
            <div className="order-cost-header">
                <h2 className="order-cost-heading">{title}</h2>

                {showSearch && (
                    <div className="order-cost-tools">
                        <div className="order-cost-search">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2">
                                <circle cx="11" cy="11" r="8" />
                                <line x1="21" y1="21" x2="16.65" y2="16.65" />
                            </svg>
                            <input
                                type="text"
                                placeholder={searchPlaceholder}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <button type="button" className="order-icon-filter-btn" aria-label="Lọc danh sách">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2">
                                <line x1="4" y1="8" x2="20" y2="8" />
                                <line x1="4" y1="16" x2="20" y2="16" />
                                <circle cx="9" cy="8" r="2" fill="#161616" />
                                <circle cx="15" cy="16" r="2" fill="#161616" />
                            </svg>
                        </button>
                    </div>
                )}
            </div>

            <div className="order-table-card">
                <div className="order-table-scroll">
                    <table className="order-cost-table">
                        <thead>
                            <tr>
                                <th>Chi phí dịch vụ</th>
                                <th>Thời gian lưu trú</th>
                                <th>Số khách</th>
                                <th>Tổng chi phí</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredItems.map((item, idx) => (
                                <tr key={idx}>
                                    <td className="cost-name-col">
                                        <div className="cost-item-title">{item.name}</div>
                                        <div className="cost-item-sub">Mã đơn: {item.id}</div>
                                    </td>
                                    <td>
                                        <div className="stay-date-wrap">
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2">
                                                <rect x="3" y="4" width="18" height="18" rx="2" />
                                                <line x1="16" y1="2" x2="16" y2="6" />
                                                <line x1="8" y1="2" x2="8" y2="6" />
                                                <line x1="3" y1="10" x2="21" y2="10" />
                                            </svg>
                                            <span>{item.stayPeriod}</span>
                                        </div>
                                    </td>
                                    <td className="room-guests-cell">{item.guests}</td>
                                    <td className="room-cost-cell">{item.totalCost}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    );
};

export default OrderCostSection;