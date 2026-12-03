const KEY_LABELS: Record<string, string> = {
  code: 'Mã voucher',
  discount: 'Giảm giá',
  max: 'Giảm tối đa',
  min: 'Đơn tối thiểu',
  status: 'Trạng thái',
  checkIn: 'Nhận phòng',
  checkOut: 'Trả phòng',
  time: 'Giờ',
  amount: 'Số tiền',
  uninvoiced: 'Chờ thu',
  roomNumber: 'Số phòng',
  roomName: 'Tên phòng',
  basePrice: 'Giá/đêm',
  floorId: 'Mã tầng',
  roomTypeId: 'Mã loại phòng',
  imageId: 'Mã ảnh',
  url: 'Ảnh',
  serviceName: 'Tên dịch vụ',
  servicePrice: 'Đơn giá',
  serviceTypeId: 'Mã loại dịch vụ',
  email: 'Email',
  file: 'Tệp',
  format: 'Định dạng',
  name: 'Họ tên',
  fullName: 'Họ tên',
  phone: 'SĐT',
  gender: 'Giới tính',
  dateBorn: 'Ngày sinh',
  refundStatus: 'Hoàn tiền',
  refundAmount: 'Tiền hoàn',
  penaltyAmount: 'Phí phạt',
  note: 'Ghi chú',
  typeName: 'Loại phí',
  feeType: 'Loại phí',
};

const VALUE_LABELS: Record<string, string> = {
  ACTIVE: 'Đang hoạt động',
  INACTIVE: 'Tạm ngưng',
  OUT_OF_SERVICE: 'Ngừng phục vụ',
  DISABLED: 'Vô hiệu hóa',
  UPCOMING: 'Sắp diễn ra',
  EXPIRED: 'Hết hạn',
  BANNED: 'Đã khóa',
  PENDING: 'Chờ thanh toán',
  CONFIRMED: 'Đã xác nhận',
  CHECKED_IN: 'Đã nhận phòng',
  CHECKED_OUT: 'Đã trả phòng',
  CANCELLED: 'Đã hủy',
  REJECTED: 'Đã từ chối',
  NO_SHOW: 'Khách không đến',
  PAID: 'Đã thanh toán',
  UNPAID: 'Chưa thanh toán',
  DECLINED: 'Từ chối',
  REFUNDED: 'Đã hoàn tiền',
  AWAITING_VERIFICATION: 'Chờ xác minh',
  MAINTENANCE: 'Đang bảo trì',
  AVAILABLE: 'Còn trống',
  OCCUPIED: 'Đang sử dụng',
  BOOKED: 'Đã đặt',
  MALE: 'Nam',
  FEMALE: 'Nữ',
  OTHER: 'Khác',
};

const MONEY_KEYS = new Set([
  'max',
  'min',
  'amount',
  'uninvoiced',
  'basePrice',
  'servicePrice',
  'refundAmount',
  'penaltyAmount',
]);

/** Đổi chuỗi ngày yyyy-MM-dd (kèm giờ HH:mm nếu có) sang dd/MM/yyyy cho dễ đọc. */
export function formatIsoDatesInText(text: string): string {
  return text
    .replace(/(\d{4})-(\d{2})-(\d{2})[T ](\d{2}:\d{2})(?::\d{2})?/g, '$4 $3/$2/$1')
    .replace(/(\d{4})-(\d{2})-(\d{2})/g, '$3/$2/$1');
}

function formatMoneyValue(raw: string): string {
  const num = Number(raw);
  if (!Number.isFinite(num)) return raw;
  return `${Math.round(num).toLocaleString('vi-VN')} ₫`;
}

function formatSingleValue(key: string, rawVal: string): string {
  const trimmed = rawVal.trim();
  if (!trimmed || trimmed === 'null') return '—';

  if (VALUE_LABELS[trimmed]) return VALUE_LABELS[trimmed];

  if (key === 'discount') {
    const num = Number(trimmed.replace('%', ''));
    return Number.isFinite(num) ? `${Number(num.toFixed(2))}%` : trimmed;
  }

  if (MONEY_KEYS.has(key)) {
    return formatMoneyValue(trimmed);
  }

  return formatIsoDatesInText(trimmed);
}

/** Chuyển chuỗi kỹ thuật (vd: "code=FLASH30, max=1000000.00, status=DISABLED") sang tiếng Việt dễ đọc. */
export function formatActivityLogData(raw?: string | null): string {
  if (!raw || !raw.trim()) return '';
  const text = raw.trim();

  if (!text.includes('=')) {
    return formatIsoDatesInText(text);
  }

  const parts = text.split(/,\s*(?=[A-Za-z0-9_]+=)/);
  const formatted = parts.map((part) => {
    const eqIndex = part.indexOf('=');
    if (eqIndex <= 0) return formatIsoDatesInText(part);

    const key = part.slice(0, eqIndex).trim();
    const val = part.slice(eqIndex + 1).trim();
    const label = KEY_LABELS[key] || key;
    return `${label}: ${formatSingleValue(key, val)}`;
  });

  return formatted.join(' · ');
}
