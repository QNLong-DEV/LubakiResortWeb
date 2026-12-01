import { formatMoneyVnd, RevenueTotals } from '../utils/revenueStats';

interface RevenueStructureDonutProps {
  totals: RevenueTotals;
  loading?: boolean;
  subtitle?: string;
}

const PENALTY_COLOR = '#6B7F99';

function calcSharePercent(part: number, total: number): number {
  if (!total || total <= 0) return 0;
  return Math.round((part / total) * 100);
}

/** Donut 3 phần thể hiện cơ cấu doanh thu (Lưu trú / Phụ thu / Phí phạt). */
export function RevenueStructureDonut({
  totals,
  loading = false,
  subtitle = 'Tỷ trọng theo nguồn thu',
}: RevenueStructureDonutProps) {
  const stay = Math.max(0, totals.doanhThuBooking);
  const extra = Math.max(0, totals.doanhThuPhuThu);
  const penalty = Math.max(0, totals.doanhThuPhiPhat);
  const total = stay + extra + penalty;

  const stayPct = calcSharePercent(stay, total);
  const extraPct = calcSharePercent(extra, total);
  const penaltyPct = total > 0 ? Math.max(0, 100 - stayPct - extraPct) : 0;

  const stayStop = total > 0 ? (stay / total) * 100 : 0;
  const extraStop = total > 0 ? ((stay + extra) / total) * 100 : 0;

  const donutStyle =
    total > 0
      ? {
          background: `conic-gradient(
            var(--green) 0% ${stayStop}%,
            var(--gold) ${stayStop}% ${extraStop}%,
            ${PENALTY_COLOR} ${extraStop}% 100%
          )`,
        }
      : { background: '#dce1dd' };

  const rows = [
    { label: 'Lưu trú', value: stay, pct: stayPct, color: 'var(--green)' },
    { label: 'Phụ thu', value: extra, pct: extraPct, color: 'var(--gold)' },
    { label: 'Phí phạt', value: penalty, pct: penaltyPct, color: PENALTY_COLOR },
  ];

  return (
    <div className="rev-donut-panel">
      <div className="rev-donut-head">
        <h4>Cơ cấu doanh thu</h4>
        <p>{subtitle}</p>
      </div>

      {loading ? (
        <div className="rev-donut-skeleton">
          <div className="rev-skeleton rev-skeleton-circle" />
          <div className="rev-skeleton rev-skeleton-line" />
          <div className="rev-skeleton rev-skeleton-line" />
          <div className="rev-skeleton rev-skeleton-line" />
        </div>
      ) : (
        <>
          <div className="donut rev-donut-ring" style={donutStyle}>
            <div>
              <strong>{stayPct}%</strong>
              <small>Lưu trú</small>
            </div>
          </div>

          <div className="room-legend rev-donut-legend">
            {rows.map((row) => (
              <p key={row.label}>
                <span>
                  <i className="dot" style={{ background: row.color }} />
                  {row.label}
                  <small style={{ color: 'var(--muted)' }}>({row.pct}%)</small>
                </span>
                <b>{formatMoneyVnd(row.value)}</b>
              </p>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
