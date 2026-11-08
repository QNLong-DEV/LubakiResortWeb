import { api } from './client';

// API #12: dịch vụ đang hoạt động để khách chọn khi đặt phòng.
// Dữ liệu trả về: { id, serviceName, serviceDescription, servicePrice, serviceTypeId, serviceTypeName }
export const fetchServices = async (typeId) => {
    const { data } = await api.get('/services', { params: typeId ? { typeId } : {} });
    return data.map((service) => ({ ...service, servicePrice: Number(service.servicePrice) }));
};
