// Danh sách dịch vụ lấy từ API #12 (guest/hooks/useServices.js), file này chỉ còn hàm định dạng tiền.
export const formatPrice = (value) => `${Number(value).toLocaleString('vi-VN')}đ`;
