/**
 * Quy tắc tính giá phòng theo từng đêm (QTA-05):
 * - Ngày lễ / Tết: 150% giá cơ bản (ưu tiên nếu trùng cuối tuần)
 * - Cuối tuần (Thứ 6, Thứ 7, Chủ nhật): 120% giá cơ bản
 * - Ngày thường (Thứ 2 – Thứ 5): 100% giá cơ bản
 */

// Phải khớp với RoomPriceCalculator.java ở backend (backend mới là nơi tính tiền chính thức)
const FIXED_HOLIDAY_NAMES: Record<string, string> = {
  '01-01': 'Tết Dương lịch',
  '04-30': 'Ngày Giải phóng miền Nam',
  '05-01': 'Quốc tế Lao động',
  '09-02': 'Quốc khánh',
};

const SPECIAL_HOLIDAY_NAMES: Record<string, string> = {
  // 2026: Tết Bính Ngọ & Giỗ Tổ
  '2026-02-16': 'Tết Nguyên đán', '2026-02-17': 'Tết Nguyên đán', '2026-02-18': 'Tết Nguyên đán',
  '2026-02-19': 'Tết Nguyên đán', '2026-02-20': 'Tết Nguyên đán', '2026-04-26': 'Giỗ Tổ Hùng Vương',
  // 2027: Tết Đinh Mùi & Giỗ Tổ
  '2027-02-05': 'Tết Nguyên đán', '2027-02-06': 'Tết Nguyên đán', '2027-02-07': 'Tết Nguyên đán',
  '2027-02-08': 'Tết Nguyên đán', '2027-02-09': 'Tết Nguyên đán', '2027-04-16': 'Giỗ Tổ Hùng Vương',
};

const FIXED_HOLIDAYS = new Set(Object.keys(FIXED_HOLIDAY_NAMES));
const SPECIAL_HOLIDAYS = new Set(Object.keys(SPECIAL_HOLIDAY_NAMES));

const WEEKDAY_NAMES = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];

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

// ---------- Tách giá theo loại đêm để hiển thị lý do tăng giá ----------

export type NightKind = 'WEEKDAY' | 'WEEKEND' | 'HOLIDAY';

export interface NightInfo {
  date: string;        // yyyy-MM-dd
  label: string;       // "Thứ 7, 06/12"
  kind: NightKind;
  rate: number;        // 1.0 / 1.2 / 1.5
  price: number;       // giá đêm đó
  reason: string;      // lý do áp hệ số
}

export interface NightGroup {
  kind: NightKind;
  rate: number;
  unitPrice: number;
  nights: NightInfo[];
  subtotal: number;
}

export interface StayBreakdown {
  basePrice: number;
  total: number;
  nights: NightInfo[];
  groups: NightGroup[];   // thứ tự: ngày thường, cuối tuần, lễ
  surcharge: number;      // phần tăng thêm so với tính toàn bộ bằng giá cơ bản
}

export const NIGHT_KIND_LABEL: Record<NightKind, string> = {
  WEEKDAY: 'Ngày thường',
  WEEKEND: 'Cuối tuần',
  HOLIDAY: 'Lễ / Tết',
};

export function describeNight(date: Date): { kind: NightKind; rate: number; reason: string } {
  const iso = formatDate(date);
  const holiday = SPECIAL_HOLIDAY_NAMES[iso] ?? FIXED_HOLIDAY_NAMES[iso.slice(5)];
  const weekday = WEEKDAY_NAMES[date.getDay()];
  if (holiday) {
    const day = date.getDay();
    const onWeekend = day === 5 || day === 6 || day === 0;
    return {
      kind: 'HOLIDAY',
      rate: 1.5,
      reason: `${holiday}: +50% giá cơ bản${onWeekend ? ' (trùng cuối tuần, chỉ tính giá lễ)' : ''}`,
    };
  }
  const rate = getNightRate(date);
  if (rate === 1.2) {
    return { kind: 'WEEKEND', rate, reason: `${weekday} (cuối tuần): +20% giá cơ bản` };
  }
  return { kind: 'WEEKDAY', rate: 1, reason: `${weekday}: giá cơ bản` };
}

export function getStayBreakdown(
  basePrice: number,
  checkInDate?: string | null,
  checkOutDate?: string | null,
): StayBreakdown {
  const start = parseLocalDate(checkInDate);
  const end = parseLocalDate(checkOutDate);
  const price = Number(basePrice || 0);
  const empty: StayBreakdown = { basePrice: price, total: 0, nights: [], groups: [], surcharge: 0 };
  if (!start || !end || end <= start || price <= 0) return empty;

  const nights: NightInfo[] = [];
  const cursor = new Date(start);
  while (cursor < end) {
    const info = describeNight(cursor);
    const dd = String(cursor.getDate()).padStart(2, '0');
    const mm = String(cursor.getMonth() + 1).padStart(2, '0');
    nights.push({
      date: formatDate(cursor),
      label: `${WEEKDAY_NAMES[cursor.getDay()]}, ${dd}/${mm}`,
      kind: info.kind,
      rate: info.rate,
      price: Math.round(price * info.rate),
      reason: info.reason,
    });
    cursor.setDate(cursor.getDate() + 1);
  }

  const groups: NightGroup[] = (['WEEKDAY', 'WEEKEND', 'HOLIDAY'] as NightKind[])
    .map((kind) => {
      const list = nights.filter((n) => n.kind === kind);
      return {
        kind,
        rate: list[0]?.rate ?? 1,
        unitPrice: list[0]?.price ?? price,
        nights: list,
        subtotal: list.reduce((sum, n) => sum + n.price, 0),
      };
    })
    .filter((g) => g.nights.length > 0);

  const total = nights.reduce((sum, n) => sum + n.price, 0);
  return { basePrice: price, total, nights, groups, surcharge: total - price * nights.length };
}
