import React, { useState } from 'react';
import PickerModal from './PickerModal';
import { formatPrice, serviceTypeLabels, servicesList } from '../data/services';

const ALL_TYPES = 'ALL';

const filterOptions = [
    { value: ALL_TYPES, label: 'Tất cả' },
    ...Object.entries(serviceTypeLabels).map(([value, label]) => ({ value, label })),
];

// Model dịch vụ không có ảnh nên dùng icon theo loại dịch vụ
const serviceTypeIcons = {
    SPA: (
        <>
            <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
            <path d="M2 21c0-3 1.85-5.36 5.08-6" />
        </>
    ),
    FOOD: (
        <>
            <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
            <path d="M7 2v20" />
            <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
        </>
    ),
    LAUNDRY: (
        <path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z" />
    ),
    RECREATION: (
        <>
            <circle cx="5.5" cy="17.5" r="3.5" />
            <circle cx="18.5" cy="17.5" r="3.5" />
            <path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5V14l-3-3 4-3 2 3h2" />
        </>
    ),
};

const ServicePickerModal = ({ addedServiceIds, onConfirm, onClose }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedType, setSelectedType] = useState(ALL_TYPES);
    const [selectedIds, setSelectedIds] = useState([]);

    const keyword = searchTerm.trim().toLowerCase();
    const filteredServices = servicesList.filter((service) => {
        const matchesSearch =
            service.serviceName.toLowerCase().includes(keyword) ||
            service.serviceDescription.toLowerCase().includes(keyword);
        const matchesType =
            selectedType === ALL_TYPES || service.serviceType.serviceTypeName === selectedType;
        // Khách chỉ được chọn dịch vụ đang hoạt động
        return service.status === 'ACTIVE' && matchesSearch && matchesType;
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
            emptyMessage="Không tìm thấy dịch vụ phù hợp."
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
                            {serviceTypeIcons[service.serviceType.serviceTypeName]}
                        </svg>
                    </div>

                    <div className="picker-info">
                        <span className="picker-category">
                            {serviceTypeLabels[service.serviceType.serviceTypeName].toUpperCase()}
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
