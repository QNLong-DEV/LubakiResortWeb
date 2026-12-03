// Danh sách trạng thái khớp với các enum ở backend (com.lubaki.enums) và file "Status của các table".
// tone là class màu của <Badge>: active (xanh lá), checkedin (xanh dương), pending (vàng), danger (đỏ), gray.

export type BadgeTone = 'active' | 'checkedin' | 'pending' | 'danger' | 'gray';

export interface StatusMeta {
  label: string;
  tone: BadgeTone;
}

type StatusMap<T extends string> = Record<T, StatusMeta>;

export const ROOM_STATUS: StatusMap<'ACTIVE' | 'OUT_OF_SERVICE' | 'INACTIVE'> = {
  ACTIVE: { label: 'Sẵn sàng đón khách', tone: 'active' },
  OUT_OF_SERVICE: { label: 'Ngừng phục vụ (bảo trì)', tone: 'pending' },
  INACTIVE: { label: 'Tạm ngưng hoạt động', tone: 'danger' },
};

export const SERVICE_STATUS: StatusMap<'ACTIVE' | 'OUT_OF_SERVICE' | 'INACTIVE'> = {
  ACTIVE: { label: 'Đang hoạt động', tone: 'active' },
  OUT_OF_SERVICE: { label: 'Ngừng phục vụ', tone: 'pending' },
  INACTIVE: { label: 'Tạm ngưng', tone: 'danger' },
};

export const ACCOUNT_STATUS: StatusMap<'ACTIVE' | 'INACTIVE' | 'BANNED'> = {
  ACTIVE: { label: 'Đang hoạt động', tone: 'active' },
  INACTIVE: { label: 'Ngưng hoạt động', tone: 'gray' },
  BANNED: { label: 'Bị khóa', tone: 'danger' },
};

export const BOOKING_STATUS: StatusMap<
  'PENDING' | 'CONFIRMED' | 'CHECKED_IN' | 'CHECKED_OUT' | 'CANCELLED' | 'REJECTED' | 'EXPIRED'
> = {
  PENDING: { label: 'Chờ thanh toán', tone: 'pending' },
  CONFIRMED: { label: 'Đã xác nhận', tone: 'active' },
  CHECKED_IN: { label: 'Đang lưu trú', tone: 'checkedin' },
  CHECKED_OUT: { label: 'Đã trả phòng', tone: 'gray' },
  CANCELLED: { label: 'Đã hủy', tone: 'danger' },
  REJECTED: { label: 'Bị từ chối', tone: 'danger' },
  EXPIRED: { label: 'Hết hạn', tone: 'gray' },
};

export const VOUCHER_STATUS: StatusMap<'UPCOMING' | 'ACTIVE' | 'EXPIRED' | 'DISABLED'> = {
  UPCOMING: { label: 'Sắp diễn ra', tone: 'pending' },
  ACTIVE: { label: 'Đang hoạt động', tone: 'active' },
  EXPIRED: { label: 'Hết hạn', tone: 'gray' },
  DISABLED: { label: 'Vô hiệu hóa', tone: 'danger' },
};

export const CONVERSATION_STATUS: StatusMap<'WAITING_FOR_REPLY' | 'PROCESSING' | 'COMPLETED'> = {
  WAITING_FOR_REPLY: { label: 'Chờ phản hồi', tone: 'pending' },
  PROCESSING: { label: 'Đang xử lý', tone: 'checkedin' },
  COMPLETED: { label: 'Đã xong', tone: 'active' },
};

export const INVOICE_STATUS: StatusMap<'UNPAID' | 'PAID' | 'EXPIRED' | 'REFUNDED' | 'CANCELLED'> = {
  UNPAID: { label: 'Chưa thanh toán', tone: 'pending' },
  PAID: { label: 'Đã thanh toán', tone: 'active' },
  EXPIRED: { label: 'Quá hạn thanh toán', tone: 'gray' },
  REFUNDED: { label: 'Đã hoàn tiền', tone: 'danger' },
  // Hóa đơn chênh lệch chưa thu / hoàn bị hủy theo đơn (đơn đã hủy / bị từ chối)
  CANCELLED: { label: 'Đã hủy theo đơn', tone: 'gray' },
};

export const ACTIVITY_LOG_STATUS: StatusMap<'SUCCESS' | 'FAILED'> = {
  SUCCESS: { label: 'Thành công', tone: 'active' },
  FAILED: { label: 'Thất bại', tone: 'danger' },
};

/** Nhãn + màu của một giá trị trạng thái; giá trị lạ thì hiển thị nguyên văn với màu xám. */
export function statusMeta(map: Record<string, StatusMeta>, value?: string | null): StatusMeta {
  return (value && map[value]) || { label: value || 'Chưa xác định', tone: 'gray' };
}

/** Danh sách lựa chọn cho <select>. */
export function statusOptions(map: Record<string, StatusMeta>): { value: string; label: string }[] {
  return Object.entries(map).map(([value, meta]) => ({ value, label: meta.label }));
}
