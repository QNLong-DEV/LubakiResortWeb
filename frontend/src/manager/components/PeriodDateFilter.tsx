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

/** Tạo nhãn mô tả kỳ doanh thu đang xem (Ngày / Tháng / Quý / Năm). */
export function formatPeriodRevenueLabel(period: RevenuePeriod, selectedDate: string): string {
  const [yearStr, monthStr, dayStr] = selectedDate.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  if (!year || !month || !day) return `Doanh thu (${selectedDate})`;

  switch (period) {
    case 'Ngày':
      return `Doanh thu ngày ${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;
    case 'Quý': {
      const quarter = Math.floor((month - 1) / 3) + 1;
      return `Doanh thu quý ${quarter}/${year}`;
    }
    case 'Năm':
      return `Doanh thu năm ${year}`;
    case 'Tháng':
    default:
      return `Doanh thu tháng ${month}/${year}`;
  }
}

interface PeriodDateFilterProps {
  period: RevenuePeriod;
  onPeriodChange: (period: RevenuePeriod) => void;
  selectedDate: string;
  onDateChange: (date: string) => void;
}

/** Bộ lọc kỳ thống kê (Ngày / Tháng / Quý / Năm) kèm lịch chọn ngày/tháng/năm. */
export function PeriodDateFilter({
  period,
  onPeriodChange,
  selectedDate,
  onDateChange,
}: PeriodDateFilterProps) {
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

      <input
        type="date"
        aria-label="Chọn ngày tháng năm"
        value={selectedDate}
        onChange={(e) => {
          if (e.target.value) onDateChange(e.target.value);
        }}
        style={{
          padding: '6px 12px',
          borderRadius: '8px',
          border: '1px solid #c9d2c6',
          background: '#ffffff',
          fontSize: '13px',
          color: '#214e3d',
          cursor: 'pointer',
          outline: 'none',
          fontFamily: 'inherit',
        }}
      />
    </div>
  );
}
