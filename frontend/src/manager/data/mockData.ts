import { Reservation } from '../types';

export const reservationsData: Reservation[] = [
  { id: 'LBK-240518', customer: 'KH-0184', name: 'Nguyễn Minh Anh', room: 'A.203', type: 'Deluxe Garden', in: '24/05/2026', out: '27/05/2026', total: '8.640.000 ₫', status: 'Chờ thanh toán', tone: 'pending' },
  { id: 'LBK-240517', customer: 'KH-0096', name: 'Trần Gia Huy', room: 'V.102', type: 'Villa hồ bơi', in: '24/05/2026', out: '26/05/2026', total: '12.400.000 ₫', status: 'Đã thanh toán', tone: 'paid' },
  { id: 'LBK-240514', customer: 'KH-0217', name: 'Lê Hoàng Yến', room: 'B.305', type: 'Suite hướng biển', in: '23/05/2026', out: '26/05/2026', total: '10.250.000 ₫', status: 'Đã nhận phòng', tone: 'checkedin' },
  { id: 'LBK-240509', customer: 'KH-0133', name: 'Phạm Tuấn Kiệt', room: 'A.108', type: 'Deluxe Garden', in: '20/05/2026', out: '23/05/2026', total: '7.920.000 ₫', status: 'Đã trả phòng', tone: 'gray' },
  { id: 'LBK-240501', customer: 'KH-0208', name: 'Vũ Khánh Linh', room: 'B.201', type: 'Suite hướng biển', in: '28/05/2026', out: '30/05/2026', total: '6.800.000 ₫', status: 'Khách đã hủy', tone: 'danger' },
];

export const roomsData = [
  ['A.101', 'Phòng A.101', 'Deluxe Garden', '2.480.000 ₫', '2 người', 'Đang hoạt động', 'active'],
  ['A.203', 'Phòng A.203', 'Deluxe Garden', '2.880.000 ₫', '2 người', 'Đang hoạt động', 'active'],
  ['B.305', 'Phòng B.305', 'Suite hướng biển', '3.750.000 ₫', '3 người', 'Đang hoạt động', 'active'],
  ['V.102', 'Villa V.102', 'Villa hồ bơi', '6.200.000 ₫', '6 người', 'Đang hoạt động', 'active'],
  ['V.105', 'Villa V.105', 'Villa hồ bơi', '6.500.000 ₫', '6 người', 'Tạm ngưng', 'pending'],
];

export const customersData = [
  ['KH-0184', 'Nguyễn Minh Anh', 'minhanh.n***@gmail.com', '090 *** 6812', '12/01/2026', 'Hoạt động'],
  ['KH-0096', 'Trần Gia Huy', 'giahuy.t***@gmail.com', '093 *** 2910', '04/11/2025', 'Hoạt động'],
  ['KH-0217', 'Lê Hoàng Yến', 'hoangyen.l***@icloud.com', '078 *** 8640', '19/03/2026', 'Hoạt động'],
  ['KH-0133', 'Phạm Tuấn Kiệt', 'tuan.k***@gmail.com', '091 *** 4018', '08/12/2025', 'Hoạt động'],
];

export const servicesData = [
  ['DV-001', 'Bữa sáng tại phòng', 'Ẩm thực', '420.000 ₫', 'suất', 'Đang hoạt động'],
  ['DV-008', 'Trị liệu đá nóng 60 phút', 'Spa', '1.250.000 ₫', 'lượt', 'Đang hoạt động'],
  ['DV-012', 'Đưa đón sân bay', 'Di chuyển', '780.000 ₫', 'chuyến', 'Đang hoạt động'],
  ['DV-015', 'Giặt ủi nhanh', 'Tiện ích', '180.000 ₫', 'kg', 'Tạm ngưng'],
];

export const vouchersData = [
  ['LUBAKI15', 'Ưu đãi mùa hè', 'Phần trăm', '15%', '01/05/2026', '31/07/2026', 'Đang hoạt động', 'active'],
  ['WELCOME500', 'Chào mừng thành viên', 'Số tiền', '500.000 ₫', '01/01/2026', '31/12/2026', 'Đang hoạt động', 'active'],
  ['VILLA20', 'Kỳ nghỉ Villa', 'Phần trăm', '20%', '01/06/2026', '30/06/2026', 'Sắp diễn ra', 'checkedin'],
  ['TET2026', 'Tết an nhiên', 'Phần trăm', '10%', '01/02/2026', '20/02/2026', 'Đã hết hạn', 'gray'],
];

export const logsData = [
  ['24/05/2026 · 09:45', 'Nguyễn Quốc Anh', 'Xác nhận đặt phòng', 'LBK-240517', 'Chuyển sang Đã thanh toán', 'Thành công'],
  ['24/05/2026 · 09:12', 'Trần Mai Phương', 'Cập nhật phòng', 'V.105', 'Tạm ngưng để bảo trì điều hòa', 'Thành công'],
  ['23/05/2026 · 17:30', 'Nguyễn Quốc Anh', 'Cập nhật voucher', 'VILLA20', 'Điều chỉnh thời gian hiệu lực', 'Thành công'],
  ['23/05/2026 · 16:02', 'Lê Thảo Nguyên', 'Từ chối đặt phòng', 'LBK-240488', 'Trùng lịch phòng đã xác nhận', 'Thành công'],
];
