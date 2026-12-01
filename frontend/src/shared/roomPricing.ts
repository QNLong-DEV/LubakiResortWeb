/**
 * Quy tắc tính giá phòng theo từng đêm (QTA-05):
 * - Ngày lễ / Tết: 150% giá cơ bản (ưu tiên nếu trùng cuối tuần)
 * - Cuối tuần (Thứ 6, Thứ 7, Chủ nhật): 120% giá cơ bản
 * - Ngày thường (Thứ 2 – Thứ 5): 100% giá cơ bản
 */

const FIXED_HOLIDAYS = new Set(['01-01', '04-30', '05-01', '09-02']);

const SPECIAL_HOLIDAYS = new Set([
  // 2026: Tết Bính Ngọ & Giỗ Tổ
  '2026-02-16', '2026-02-17', '2026-02-18', '2026-02-19', '2026-02-20', '2026-04-26',
  // 2027: Tết Đinh Mùi & Giỗ Tổ
  '2027-02-05', '2027-02-06', '2027-02-07', '2027-02-08', '2027-02-09', '2027-04-16',
]);

function parseLocalDate(dateStr?: string | null): Date | null {
  if (!dateStr) return null;
  const parts = String(dateStr).slice(0, 10).split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getNightRate(date: Date): number {
  const iso = formatDate(date);
  const mmdd = iso.slice(5);
  if (FIXED_HOLIDAYS.has(mmdd) || SPECIAL_HOLIDAYS.has(iso)) {
    return 1.5;
  }
  // 0 = Chủ nhật, 5 = Thứ 6, 6 = Thứ 7
  const dow = date.getDay();
  if (dow === 5 || dow === 6 || dow === 0) {
    return 1.2;
  }
  return 1.0;
}

export interface RoomStayPriceResult {
  total: number;
  nights: number;
  hasWeekend: boolean;
  hasHoliday: boolean;
}

export function calculateRoomStayTotal(
  basePrice: number,
  checkInDate?: string | null,
  checkOutDate?: string | null,
): RoomStayPriceResult {
  const start = parseLocalDate(checkInDate);
  const end = parseLocalDate(checkOutDate);
  const price = Number(basePrice || 0);

  if (!start || !end || end <= start || price <= 0) {
    return { total: 0, nights: 0, hasWeekend: false, hasHoliday: false };
  }

  let total = 0;
  let nights = 0;
  let hasWeekend = false;
  let hasHoliday = false;

  const cursor = new Date(start);
  while (cursor < end) {
    const rate = getNightRate(cursor);
    if (rate === 1.5) hasHoliday = true;
    else if (rate === 1.2) hasWeekend = true;
    total += Math.round(price * rate);
    nights += 1;
    cursor.setDate(cursor.getDate() + 1);
  }

  return { total, nights, hasWeekend, hasHoliday };
}
