import { RevenuePeriod } from '../components/PeriodDateFilter';
import { RevenuePointDTO, RevenueSeriesDTO, StaticsDTO } from '../types';

export interface RevenueTotals {
  doanhThuBooking: number;
  doanhThuPhuThu: number;
  doanhThuPhiPhat: number;
  totalDoanhThu: number;
}

export interface DeltaBadgeInfo {
  symbol: '▲' | '▼' | '●';
  text: string;
  direction: 'up' | 'down' | 'neutral';
  compareLabel: string;
}

export function pointTotal(point?: Partial<RevenuePointDTO> | null): number {
  if (!point) return 0;
  return (
    Number(point.doanhThuBooking ?? 0) +
    Number(point.doanhThuPhuThu ?? 0) +
    Number(point.doanhThuPhiPhat ?? 0)
  );
}

export function sumSeriesPoints(points: RevenuePointDTO[]): RevenueTotals {
  return points.reduce<RevenueTotals>(
    (acc, point) => {
      const booking = Number(point.doanhThuBooking ?? 0);
      const extra = Number(point.doanhThuPhuThu ?? 0);
      const penalty = Number(point.doanhThuPhiPhat ?? 0);
      acc.doanhThuBooking += booking;
      acc.doanhThuPhuThu += extra;
      acc.doanhThuPhiPhat += penalty;
      acc.totalDoanhThu += booking + extra + penalty;
      return acc;
    },
    { doanhThuBooking: 0, doanhThuPhuThu: 0, doanhThuPhiPhat: 0, totalDoanhThu: 0 },
  );
}

/**
 * Lấy cặp tổng hiện tại & kỳ trước từ series để hiển thị KPI và % tăng/giảm.
 * - Với kỳ Ngày: giá trị hiện tại là điểm đang chọn (selectedIndex), so với hôm qua (selectedIndex - 1).
 * - Với Tháng / Quý / Năm: cộng toàn bộ points và so với toàn bộ previousPoints.
 */
export function extractPeriodTotals(
  series: RevenueSeriesDTO | null,
  period: RevenuePeriod,
  fallbackStatics?: StaticsDTO | null,
): { current: RevenueTotals; previous: RevenueTotals | null } {
  if (series && Array.isArray(series.points) && series.points.length > 0) {
    if (period === 'Ngày') {
      const idx =
        typeof series.selectedIndex === 'number' &&
        series.selectedIndex >= 0 &&
        series.selectedIndex < series.points.length
          ? series.selectedIndex
          : series.points.length - 1;
      const currentPoint = series.points[idx];
      const prevPoint =
        idx > 0
          ? series.points[idx - 1]
          : series.previousPoints?.[series.previousPoints.length - 1];

      return {
        current: sumSeriesPoints(currentPoint ? [currentPoint] : []),
        previous: prevPoint ? sumSeriesPoints([prevPoint]) : null,
      };
    }

    return {
      current: sumSeriesPoints(series.points),
      previous: Array.isArray(series.previousPoints)
        ? sumSeriesPoints(series.previousPoints)
        : null,
    };
  }

  return {
    current: {
      doanhThuBooking: Number(fallbackStatics?.doanhThuBooking ?? 0),
      doanhThuPhuThu: Number(fallbackStatics?.doanhThuPhuThu ?? 0),
      doanhThuPhiPhat: Number(fallbackStatics?.doanhThuPhiPhat ?? 0),
      totalDoanhThu: Number(fallbackStatics?.totalDoanhThu ?? 0),
    },
    previous: null,
  };
}

export function getComparePeriodLabel(period: RevenuePeriod): string {
  switch (period) {
    case 'Ngày':
      return 'so với hôm qua';
    case 'Quý':
      return 'so với quý trước';
    case 'Năm':
      return 'so với năm trước';
    case 'Tháng':
    default:
      return 'so với tháng trước';
  }
}

export function computeDeltaBadge(
  current: number,
  previous: number | null | undefined,
  period: RevenuePeriod,
): DeltaBadgeInfo {
  const compareLabel = getComparePeriodLabel(period);

  if (previous == null) {
    return {
      symbol: '●',
      text: '—',
      direction: 'neutral',
      compareLabel,
    };
  }

  if (previous === 0) {
    if (current === 0) {
      return {
        symbol: '●',
        text: '0%',
        direction: 'neutral',
        compareLabel,
      };
    }
    if (current > 0) {
      return {
        symbol: '▲',
        text: `+${formatMoneyVnd(current)}`,
        direction: 'up',
        compareLabel,
      };
    }
    return {
      symbol: '▼',
      text: formatMoneyVnd(current),
      direction: 'down',
      compareLabel,
    };
  }

  const pct = ((current - previous) / previous) * 100;
  if (!Number.isFinite(pct)) {
    return {
      symbol: '●',
      text: '—',
      direction: 'neutral',
      compareLabel,
    };
  }

  if (Math.abs(pct) < 0.5) {
    const sign = pct > 0 ? '+' : '';
    return {
      symbol: '●',
      text: `${sign}${pct.toFixed(1)}%`,
      direction: 'neutral',
      compareLabel,
    };
  }

  if (pct > 0) {
    return {
      symbol: '▲',
      text: `+${pct.toFixed(1)}%`,
      direction: 'up',
      compareLabel,
    };
  }

  return {
    symbol: '▼',
    text: `${pct.toFixed(1)}%`,
    direction: 'down',
    compareLabel,
  };
}

export function formatMoneyVnd(value?: number | null): string {
  if (value == null || !Number.isFinite(value)) return '0 ₫';
  return `${new Intl.NumberFormat('vi-VN').format(Math.round(value))} ₫`;
}

export function formatShortMoney(value: number): string {
  if (!Number.isFinite(value) || value === 0) return '0';
  const abs = Math.abs(value);
  if (abs >= 1_000_000_000) {
    const billions = value / 1_000_000_000;
    return `${Number.isInteger(billions) ? billions : billions.toFixed(1).replace('.', ',')} tỷ`;
  }
  if (abs >= 1_000_000) {
    const millions = value / 1_000_000;
    return `${Number.isInteger(millions) ? millions : millions.toFixed(1).replace('.', ',')} tr`;
  }
  if (abs >= 1_000) {
    return `${Math.round(value / 1_000)}k`;
  }
  return String(Math.round(value));
}
