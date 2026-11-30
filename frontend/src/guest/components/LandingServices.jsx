import React from 'react';
import { useServices } from '../hooks/useServices';
import '../styles/LandingServices.css';

// Số dịch vụ tiêu biểu hiển thị trên mỗi ô (chỉ tên, không hiện giá)
const PREVIEW_COUNT = 4;

const photo = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=80`;

const iconProps = { width: 28, height: 28, viewBox: '0 0 24 24', fill: 'none', stroke: '#d4af37', strokeWidth: 1.5 };

// Câu giới thiệu và icon theo loại dịch vụ (serviceTypeId trong database).
// Tên loại, số dịch vụ, giá và danh sách dịch vụ đều lấy từ API.
const typeDecor = {
    1: {
        image: photo('1544161515-4ab6ce6db874'),
        tagline: 'Tái tạo năng lượng cho cơ thể và tâm trí với các liệu trình chăm sóc từ chuyên gia.',
        icon: <svg {...iconProps}><path d="M12 2C9 7 4 9 4 14a8 8 0 0016 0c0-5-5-7-8-12z" /></svg>,
    },
    2: {
        image: photo('1414235077428-338989a2e8c0'),
        tagline: 'Hành trình ẩm thực từ hải sản tươi sống trong ngày đến bữa tối lãng mạn bên bãi biển.',
        icon: (
            <svg {...iconProps}>
                <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z" />
                <line x1="6" y1="17" x2="18" y2="17" />
            </svg>
        ),
    },
    3: {
        image: photo('1545173168-9f1947eebb7f'),
        tagline: 'Giặt ủi và chăm sóc trang phục nhanh chóng để bạn luôn chỉn chu suốt kỳ nghỉ.',
        icon: (
            <svg {...iconProps}>
                <path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z" />
            </svg>
        ),
    },
    4: {
        image: photo('1506126613408-eca07ce68773'),
        tagline: 'Sân tennis chuẩn quốc tế, thể thao dưới nước và lớp yoga hướng biển mỗi sáng.',
        icon: (
            <svg {...iconProps}>
                <path d="M6.5 6.5l11 11" /><path d="M21 21l-1-1" /><path d="M3 3l1 1" />
                <path d="M18 22l4-4" /><path d="M2 6l4-4" /><path d="M3 10l7-7" /><path d="M14 21l7-7" />
            </svg>
        ),
    },
    5: {
        image: photo('1449965408869-eaa3f722e40d'),
        tagline: 'Đưa đón sân bay, thuê xe và đỗ xe hộ để hành trình của bạn luôn thuận tiện.',
        icon: (
            <svg {...iconProps}>
                <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L18 10l-2.7-3.6A2 2 0 0 0 13.7 6H8.3a2 2 0 0 0-1.6.8L4 10l-1.5.6C1.7 10.9 1 11.7 1 12.6V16c0 .6.4 1 1 1h2" />
                <circle cx="7" cy="17" r="2" /><circle cx="17" cy="17" r="2" />
            </svg>
        ),
    },
    6: {
        image: photo('1528127269322-539801943592'),
        tagline: 'Khám phá biển đảo Nha Trang qua các tour và trải nghiệm văn hóa địa phương.',
        icon: (
            <svg {...iconProps}>
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                <circle cx="12" cy="10" r="3" />
            </svg>
        ),
    },
};

const defaultDecor = {
    image: photo('1540541338287-41700207dee6'),
    tagline: 'Dịch vụ dành riêng cho khách lưu trú tại Lubaki Resort.',
    icon: <svg {...iconProps}><path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.8 6.6 19.5l1.2-6-4.5-4.2 6.1-.7Z" /></svg>,
};

const LandingServices = () => {
    const { services, serviceTypes, loading, error, reload } = useServices();

    // Gom dịch vụ theo loại: số dịch vụ và vài dịch vụ tiêu biểu làm ví dụ
    const groups = serviceTypes.map((type) => {
        const items = services.filter((service) => service.serviceTypeId === type.id);
        return {
            ...type,
            ...(typeDecor[type.id] ?? defaultDecor),
            count: items.length,
            preview: items.slice(0, PREVIEW_COUNT),
        };
    });

    return (
        <section className="landing-services" id="services">
            <h2 className="services-heading serif-title">
                Dịch Vụ & Tiện Ích<br />Đẳng Cấp
            </h2>

            {loading && <p className="services-message">Đang tải danh sách dịch vụ...</p>}
            {error && (
                <p className="services-message">
                    {error}{' '}
                    <button type="button" className="services-retry" onClick={reload}>Thử lại</button>
                </p>
            )}

            {/* Lưới ô dọc tràn ngang màn hình: mỗi loại dịch vụ là một ô ảnh, rê chuột vào ô thì ô nở rộng và hiện chi tiết */}
            {!loading && !error && (
                <div className="services-strip">
                    {groups.map((group) => (
                        <article
                            className="service-panel"
                            key={group.id}
                            style={{ backgroundImage: `url('${group.image}')` }}
                            tabIndex={0}
                        >
                            <div className="service-panel-shade" />
                            <div className="service-panel-body">
                                <div className="service-icon">{group.icon}</div>
                                <h3 className="service-title">{group.name}</h3>
                                <p className="service-meta">{group.count} dịch vụ</p>
                                <div className="service-panel-more">
                                    <p className="service-desc">{group.tagline}</p>
                                    {group.preview.length > 0 && (
                                        <ul className="service-preview">
                                            {group.preview.map((service) => (
                                                <li key={service.id}>{service.serviceName}</li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
};

export default LandingServices;
