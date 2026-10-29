export type Page = 
  | 'Tổng quan'
  | 'Quản lý đặt phòng'
  | 'Quản lý phòng'
  | 'Quản lý khách hàng'
  | 'Quản lý dịch vụ'
  | 'Quản lý voucher'
  | 'Tin nhắn khách hàng'
  | 'Báo cáo thống kê'
  | 'Nhật ký hoạt động';

export interface Reservation {
  id: string;
  customer: string;
  name: string;
  room: string;
  type: string;
  in: string;
  out: string;
  total: string;
  status: string;
  tone: 'pending' | 'paid' | 'checkedin' | 'gray' | 'danger' | string;
  new?: boolean;
}
