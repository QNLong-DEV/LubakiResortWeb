import React, { useState } from 'react';
import '../styles/OrderCostSection.css';

// Mỗi bảng tự truyền cột và dữ liệu của mình: dịch vụ, phát sinh, hóa đơn
const OrderCostSection = ({
    title,
    searchPlaceholder = 'Tìm kiếm...',
    showSearch = true,
    columns,
    rows,
    emptyMessage = 'Chưa có dữ liệu.',
}) => {
    const [searchTerm, setSearchTerm] = useState('');

    const keyword = searchTerm.toLowerCase();
    const filteredRows = rows.filter((row) =>
        row.some((value) => String(value).toLowerCase().includes(keyword))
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
                    </div>
                )}
            </div>

            <div className="order-table-card">
                <div className="order-table-scroll">
                    <table className="order-cost-table">
                        <thead>
                            <tr>
                                {columns.map((column) => (
                                    <th key={column}>{column}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {filteredRows.length > 0 ? (
                                filteredRows.map((row) => (
                                    <tr key={row.join('|')}>
                                        {row.map((value, index) => (
                                            <td
                                                key={columns[index]}
                                                className={index === 0 ? 'cost-name-col' : 'room-guests-cell'}
                                            >
                                                {value}
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={columns.length} className="order-table-empty">
                                        {emptyMessage}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    );
};

export default OrderCostSection;
