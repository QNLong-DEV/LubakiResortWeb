// Dữ liệu mẫu theo đúng model ServiceEntity, TypeOfService và data.sql của backend.
// Backend chưa có API dịch vụ, sau này thay bằng dữ liệu từ API.
const serviceTypes = {
    spa: { id: 1, serviceTypeName: 'SPA' },
    food: { id: 2, serviceTypeName: 'FOOD' },
    laundry: { id: 3, serviceTypeName: 'LAUNDRY' },
    recreation: { id: 4, serviceTypeName: 'RECREATION' },
};

// serviceTypeName trong database là mã tiếng Anh, chỉ đổi sang tiếng Việt khi hiển thị
export const serviceTypeLabels = {
    SPA: 'Spa',
    FOOD: 'Ẩm thực',
    LAUNDRY: 'Giặt ủi',
    RECREATION: 'Giải trí',
};

export const servicesList = [
    {
        id: 1,
        serviceName: 'Spa 60 phút',
        serviceDescription: 'Dịch vụ spa thư giãn',
        servicePrice: 500000,
        status: 'ACTIVE',
        serviceType: serviceTypes.spa,
    },
    {
        id: 2,
        serviceName: 'Spa 90 phút',
        serviceDescription: 'Dịch vụ spa chuyên sâu',
        servicePrice: 750000,
        status: 'ACTIVE',
        serviceType: serviceTypes.spa,
    },
    {
        id: 3,
        serviceName: 'Bữa sáng',
        serviceDescription: 'Bữa sáng tại resort',
        servicePrice: 180000,
        status: 'ACTIVE',
        serviceType: serviceTypes.food,
    },
    {
        id: 4,
        serviceName: 'Ăn tối',
        serviceDescription: 'Bữa tối theo set menu',
        servicePrice: 450000,
        status: 'ACTIVE',
        serviceType: serviceTypes.food,
    },
    {
        id: 5,
        serviceName: 'Giặt ủi',
        serviceDescription: 'Dịch vụ giặt ủi theo túi',
        servicePrice: 120000,
        status: 'ACTIVE',
        serviceType: serviceTypes.laundry,
    },
    {
        id: 6,
        serviceName: 'Thuê xe đạp',
        serviceDescription: 'Thuê xe đạp trong khuôn viên',
        servicePrice: 80000,
        status: 'ACTIVE',
        serviceType: serviceTypes.recreation,
    },
    {
        id: 7,
        serviceName: 'Sân tennis',
        serviceDescription: 'Thuê sân tennis 1 giờ',
        servicePrice: 300000,
        status: 'ACTIVE',
        serviceType: serviceTypes.recreation,
    },
    {
        id: 8,
        serviceName: 'Minibar',
        serviceDescription: 'Gói minibar trong phòng',
        servicePrice: 200000,
        status: 'ACTIVE',
        serviceType: serviceTypes.food,
    },
];

export const formatPrice = (value) => `${value.toLocaleString('vi-VN')}đ`;
