import React, { useState } from 'react';
import PickerModal from './PickerModal';
import { formatPrice } from '../data/services';
import { useServices } from '../hooks/useServices';

const ALL_TYPES = 'ALL';

// Model dịch vụ không có ảnh nên dùng icon theo loại dịch vụ (serviceTypeId trong database)
const serviceTypeIcons = {
    1: (
        <>
            <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
            <path d="M2 21c0-3 1.85-5.36 5.08-6" />
        </>
    ),
    2: (
        <>
            <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
            <path d="M7 2v20" />
            <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
        </>
    ),
    3: (
        <path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z" />
    ),
    4: (
        <>
            <circle cx="5.5" cy="17.5" r="3.5" />
            <circle cx="18.5" cy="17.5" r="3.5" />
            <path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5V14l-3-3 4-3 2 3h2" />
        </>
    ),
    // Đưa đón & di chuyển
    5: (
        <>
            <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L18 10l-2.7-3.6A2 2 0 0 0 13.7 6H8.3a2 2 0 0 0-1.6.8L4 10l-1.5.6C1.7 10.9 1 11.7 1 12.6V16c0 .6.4 1 1 1h2" />
            <circle cx="7" cy="17" r="2" />
            <circle cx="17" cy="17" r="2" />
        </>
    ),
    // Tour & trải nghiệm
    6: (
        <>
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
            <circle cx="12" cy="10" r="3" />
        </>
    ),
};

// Loại dịch vụ chưa có icon riêng
const defaultIcon = <path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.8 6.6 19.5l1.2-6-4.5-4.2 6.1-.7Z" />;

const ServicePickerModal = ({ addedServiceIds, onConfirm, onClose }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedType, setSelectedType] = useState(ALL_TYPES);
    const [selectedIds, setSelectedIds] = useState([]);
    const { services: servicesList, serviceTypes, loading, error } = useServices();

    const filterOptions = [
        { value: ALL_TYPES, label: 'Tất cả' },
        ...serviceTypes.map((type) => ({ value: String(type.id), label: type.name })),
    ];

    const keyword = searchTerm.trim().toLowerCase();
    const filteredServices = servicesList.filter((service) => {
        const matchesSearch =
            service.serviceName.toLowerCase().includes(keyword) ||
            (service.serviceDescription ?? '').toLowerCase().includes(keyword);
        const matchesType = selectedType === ALL_TYPES || String(service.serviceTypeId) === selectedType;
        // API chỉ trả dịch vụ đang hoạt động (ACTIVE)
        return matchesSearch && matchesType;
    });

    const toggleService = (id) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    const handleConfirm = () => {
        onConfirm(servicesList.filter((service) => selectedIds.includes(service.id)));
    };

    const renderServiceAction = (service) => {
        if (addedServiceIds.includes(service.id)) {
            return (
                <button type="button" className="picker-btn" disabled>
                    Đã thêm
                </button>
            );
        }

        const isSelected = selectedIds.includes(service.id);
        return (
            <button
                type="button"
                className={`picker-btn ${isSelected ? 'selected' : 'selectable'}`}
                aria-pressed={isSelected}
                aria-label={`${isSelected ? 'Bỏ chọn' : 'Chọn'} ${service.serviceName}`}
                onClick={() => toggleService(service.id)}
            >
                {isSelected ? '✓ Đã chọn' : 'Chọn'}
            </button>
        );
    };

    return (
        <PickerModal
            title="Thêm dịch vụ vào đơn"
            subtitle="Chọn một hoặc nhiều dịch vụ, số lượng chỉnh được sau khi thêm."
            searchLabel="Tìm dịch vụ"
            searchPlaceholder="Tìm theo tên hoặc mô tả dịch vụ..."
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            filterOptions={filterOptions}
            selectedFilter={selectedType}
            onFilterChange={setSelectedType}
            selectedCount={selectedIds.length}
            countUnit="dịch vụ"
            emptyMessage={loading ? 'Đang tải danh sách dịch vụ...' : error || 'Không tìm thấy dịch vụ phù hợp.'}
            onConfirm={handleConfirm}
            onClose={onClose}
        >
            {filteredServices.map((service) => (
                <article
                    key={service.id}
                    className={`picker-item ${selectedIds.includes(service.id) ? 'selected' : ''}`}
                >
                    <div className="picker-icon">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            {serviceTypeIcons[service.serviceTypeId] ?? defaultIcon}
                        </svg>
                    </div>

                    <div className="picker-info">
                        <span className="picker-category">
                            {service.serviceTypeName.toUpperCase()}
                        </span>
                        <h3>{service.serviceName}</h3>
                        <p>{service.serviceDescription}</p>
                    </div>

                    <div className="picker-side">
                        <div className="picker-price">
                            <strong>{formatPrice(service.servicePrice)}</strong>
                        </div>
                        {renderServiceAction(service)}
                    </div>
                </article>
            ))}
        </PickerModal>
    );
};

export default ServicePickerModal;
