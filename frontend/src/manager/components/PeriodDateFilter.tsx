import { API_URL } from '../utils/managerAuth';

export type RevenuePeriod = 'Ngày' | 'Tháng' | 'Quý' | 'Năm';
export type RevenueApiPeriod = 'DAY' | 'MONTH' | 'QUARTER' | 'YEAR';

export const REVENUE_PERIODS: RevenuePeriod[] = ['Ngày', 'Tháng', 'Quý', 'Năm'];

const STATICS_BASE_URL = `${API_URL}/manager/statics`;

export function toRevenueApiPeriod(period: RevenuePeriod): RevenueApiPeriod {
  switch (period) {
    case 'Ngày':
      return 'DAY';
    case 'Quý':
      return 'QUARTER';
    case 'Năm':
      return 'YEAR';
    case 'Tháng':
    default:
      return 'MONTH';
  }
}

/** Trả về endpoint thống kê doanh thu tổng hợp tương ứng với kỳ lọc và ngày đã chọn. */
export function getStaticsRevenueUrl(period: RevenuePeriod, selectedDate: string): string {
  switch (period) {
    case 'Ngày':
      return `${STATICS_BASE_URL}/staticsByDayAndMonthAndYear?day=${selectedDate}`;
    case 'Quý':
      return `${STATICS_BASE_URL}/staticsByQuarterAndYear?day=${selectedDate}`;
    case 'Năm':
      return `${STATICS_BASE_URL}/staticsByYear?day=${selectedDate}`;
    case 'Tháng':
    default:
      return `${STATICS_BASE_URL}/staticsByMonthAndYear?day=${selectedDate}`;
  }
}

/** Trả về endpoint chuỗi thời gian doanh thu cho biểu đồ theo kỳ và ngày đã chọn. */
export function getStaticsSeriesUrl(period: RevenuePeriod, selectedDate: string): string {
  return `${STATICS_BASE_URL}/series?period=${toRevenueApiPeriod(period)}&date=${selectedDate}`;
}

/** Tách year, month, day từ chuỗi yyyy-MM-dd (fallback về hôm nay nếu không hợp lệ). */
export function parseIsoDateParts(selectedDate: string): { year: number; month: number; day: number } {
  const [yearStr, monthStr, dayStr] = (selectedDate || '').split('-');
  const now = new Date();
  const year = Number(yearStr) || now.getFullYear();
  const monthNum = Number(monthStr);
  const dayNum = Number(dayStr);
  return {
    year,
    month: monthNum >= 1 && monthNum <= 12 ? monthNum : now.getMonth() + 1,
    day: dayNum >= 1 && dayNum <= 31 ? dayNum : now.getDate(),
  };
}

function buildIsoDate(year: number, month: number, day: number): string {
  const maxDay = new Date(year, month, 0).getDate();
  const safeDay = Math.min(Math.max(1, day), maxDay);
  return `${year}-${String(month).padStart(2, '0')}-${String(safeDay).padStart(2, '0')}`;
}

/** Nhãn ngắn nhất quán theo kỳ: "Ngày 03/12/2026" | "Tháng 12/2026" | "Quý 4/2026" | "Năm 2026". */
export function formatPeriodShort(period: RevenuePeriod, selectedDate: string): string {
  const { year, month, day } = parseIsoDateParts(selectedDate);
  switch (period) {
    case 'Ngày':
      return `Ngày ${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;
    case 'Quý': {
      const quarter = Math.floor((month - 1) / 3) + 1;
      return `Quý ${quarter}/${year}`;
    }
    case 'Năm':
      return `Năm ${year}`;
    case 'Tháng':
    default:
      return `Tháng ${String(month).padStart(2, '0')}/${year}`;
  }
}

/** Tạo nhãn mô tả kỳ doanh thu đang xem (Ngày / Tháng / Quý / Năm). */
export function formatPeriodRevenueLabel(period: RevenuePeriod, selectedDate: string): string {
  const short = formatPeriodShort(period, selectedDate);
  return `Doanh thu ${short.charAt(0).toLowerCase()}${short.slice(1)}`;
}

interface PeriodDateFilterProps {
  period: RevenuePeriod;
  onPeriodChange: (period: RevenuePeriod) => void;
  selectedDate: string;
  onDateChange: (date: string) => void;
}

const selectStyle: React.CSSProperties = {
  padding: '6px 10px',
  borderRadius: '8px',
  border: '1px solid #c9d2c6',
  background: '#ffffff',
  fontSize: '13px',
  color: '#214e3d',
  cursor: 'pointer',
  outline: 'none',
  fontFamily: 'inherit',
};

/** Bộ lọc kỳ thống kê (Ngày / Tháng / Quý / Năm) kèm bộ chọn đúng theo từng kỳ. */
export function PeriodDateFilter({
  period,
  onPeriodChange,
  selectedDate,
  onDateChange,
}: PeriodDateFilterProps) {
  const { year, month, day } = parseIsoDateParts(selectedDate);
  const quarter = Math.floor((month - 1) / 3) + 1;
  const currentYear = new Date().getFullYear();
  const baseYears = Array.from({ length: 6 }, (_, i) => currentYear - 4 + i);
  const yearOptions = baseYears.includes(year) ? baseYears : [...baseYears, year].sort((a, b) => a - b);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
      <div className="segmented">
        {REVENUE_PERIODS.map((item) => (
          <button
            key={item}
            type="button"
            className={period === item ? 'on' : ''}
            onClick={() => onPeriodChange(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {period === 'Ngày' && (
        <input
          type="date"
          aria-label="Chọn ngày thống kê"
          value={selectedDate}
          onChange={(e) => {
            if (e.target.value) onDateChange(e.target.value);
          }}
          style={selectStyle}
        />
      )}

      {period === 'Tháng' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <select
            aria-label="Chọn tháng thống kê"
            value={month}
            onChange={(e) => onDateChange(buildIsoDate(year, Number(e.target.value), day))}
            style={selectStyle}
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>
                Tháng {m}
              </option>
            ))}
          </select>
          <select
            aria-label="Chọn năm thống kê"
            value={year}
            onChange={(e) => onDateChange(buildIsoDate(Number(e.target.value), month, day))}
            style={selectStyle}
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                Năm {y}
              </option>
            ))}
          </select>
        </div>
      )}

      {period === 'Quý' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <select
            aria-label="Chọn quý thống kê"
            value={quarter}
            onChange={(e) => {
              const firstMonth = (Number(e.target.value) - 1) * 3 + 1;
              onDateChange(buildIsoDate(year, firstMonth, 1));
            }}
            style={selectStyle}
          >
            <option value={1}>Quý 1 (T1–T3)</option>
            <option value={2}>Quý 2 (T4–T6)</option>
            <option value={3}>Quý 3 (T7–T9)</option>
            <option value={4}>Quý 4 (T10–T12)</option>
          </select>
          <select
            aria-label="Chọn năm thống kê"
            value={year}
            onChange={(e) => onDateChange(buildIsoDate(Number(e.target.value), month, 1))}
            style={selectStyle}
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                Năm {y}
              </option>
            ))}
          </select>
        </div>
      )}

      {period === 'Năm' && (
        <select
          aria-label="Chọn năm thống kê"
          value={year}
          onChange={(e) => onDateChange(buildIsoDate(Number(e.target.value), month, day))}
          style={selectStyle}
        >
          {yearOptions.map((y) => (
            <option key={y} value={y}>
              Năm {y}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}
