import { useId, useMemo, useState } from 'react';
import { RevenuePeriod } from './PeriodDateFilter';
import { RevenuePointDTO, RevenueSeriesDTO } from '../types';
import {
  computeDeltaBadge,
  formatMoneyVnd,
  formatShortMoney,
  pointTotal,
} from '../utils/revenueStats';

interface RevenueChartProps {
  series: RevenueSeriesDTO | null;
  period: RevenuePeriod;
  loading: boolean;
  error?: string;
}

const COLOR_BOOKING = 'var(--green)';
const COLOR_EXTRA = 'var(--gold)';
const COLOR_PENALTY = '#6B7F99';
const SEGMENT_GAP_PX = 2;
const BAR_TOP_RADIUS = 3;

const PERIOD_CAPTION: Record<RevenuePeriod, string> = {
  Ngày: 'Cột chồng 7 ngày gần nhất làm nổi bật cơ cấu thu của ngày đang chọn so với mức trung bình tuần.',
  Tháng: 'Cột chồng từng ngày kết hợp đường nét đứt cùng ngày tháng trước giúp nhận diện nhanh biến động trong tháng.',
  Quý: 'Cột chồng 3 tháng kèm mốc nét đứt cùng tháng quý trước giúp đối chiếu hiệu quả từng tháng trong quý.',
  Năm: 'Biểu đồ đường theo dõi xu hướng 12 tháng so với năm trước và đánh dấu tháng đạt doanh thu cao nhất.',
};

interface AxisScale {
  maxVnd: number;
  ticks: number[];
  unitLabel: string;
}

/** Chọn mốc trục Y đẹp (10/20/50/100... triệu; từ 1000 triệu đổi sang tỷ). */
function buildNiceAxis(maxValueVnd: number): AxisScale {
  if (!Number.isFinite(maxValueVnd) || maxValueVnd <= 0) {
    return {
      maxVnd: 40_000_000,
      ticks: [0, 10_000_000, 20_000_000, 30_000_000, 40_000_000],
      unitLabel: 'Đơn vị: triệu đồng',
    };
  }

  const maxMillions = maxValueVnd / 1_000_000;
  const targetSteps = 4;
  const rawStep = maxMillions / targetSteps;

  const candidateSteps = [
    0.2, 0.5, 1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000,
  ];
  let stepM = candidateSteps.find((s) => s >= rawStep) ?? Math.ceil(rawStep / 1000) * 1000;

  if (maxMillions >= 10 && stepM < 10) {
    stepM = [10, 20, 25, 50, 100, 200, 250, 500, 1000].find((s) => s >= rawStep) ?? stepM;
  }

  const tickCount = Math.max(2, Math.ceil(maxMillions / stepM));
  const niceMaxM = tickCount * stepM;
  const ticks = Array.from({ length: tickCount + 1 }, (_, i) => i * stepM * 1_000_000);

  return {
    maxVnd: niceMaxM * 1_000_000,
    ticks,
    unitLabel: niceMaxM >= 1000 ? 'Đơn vị: tỷ đồng' : 'Đơn vị: triệu đồng',
  };
}

function formatAxisTick(valueVnd: number, useBillion: boolean): string {
  if (valueVnd === 0) return '0';
  if (useBillion) {
    const ty = valueVnd / 1_000_000_000;
    const text = Number.isInteger(ty) ? String(ty) : ty.toFixed(1).replace('.', ',');
    return `${text} tỷ`;
  }
  const tr = valueVnd / 1_000_000;
  const text = Number.isInteger(tr) ? String(tr) : tr.toFixed(1).replace('.', ',');
  return `${text}tr`;
}

/** Tạo path hình chữ nhật bo 2 góc trên (rx/ry = 3px) cho đoạn trên cùng của cột chồng. */
function roundedTopBarPath(x: number, y: number, w: number, h: number, r: number): string {
  const rad = Math.min(r, w / 2, h / 2);
  if (rad <= 0.3) {
    return `M ${x} ${y} H ${x + w} V ${y + h} H ${x} Z`;
  }
  return [
    `M ${x} ${y + rad}`,
    `Q ${x} ${y} ${x + rad} ${y}`,
    `H ${x + w - rad}`,
    `Q ${x + w} ${y} ${x + w} ${y + rad}`,
    `V ${y + h}`,
    `H ${x}`,
    'Z',
  ].join(' ');
}

interface StackedSegmentRect {
  key: 'booking' | 'extra' | 'penalty';
  color: string;
  y: number;
  height: number;
  isTop: boolean;
}

function computeStackedSegments(
  point: RevenuePointDTO,
  baselineY: number,
  plotHeight: number,
  maxVnd: number,
): StackedSegmentRect[] {
  const raw = [
    { key: 'booking' as const, value: Math.max(0, Number(point.doanhThuBooking ?? 0)), color: COLOR_BOOKING },
    { key: 'extra' as const, value: Math.max(0, Number(point.doanhThuPhuThu ?? 0)), color: COLOR_EXTRA },
    { key: 'penalty' as const, value: Math.max(0, Number(point.doanhThuPhiPhat ?? 0)), color: COLOR_PENALTY },
  ].filter((seg) => seg.value > 0);

  if (raw.length === 0 || maxVnd <= 0) return [];

  const totalVal = raw.reduce((s, seg) => s + seg.value, 0);
  const totalPx = Math.max(2, (totalVal / maxVnd) * plotHeight);
  const totalGap = (raw.length - 1) * SEGMENT_GAP_PX;
  const drawablePx = Math.max(raw.length, totalPx - totalGap);

  let cursorY = baselineY;
  return raw.map((seg, idx) => {
    const h = Math.max(1.5, (seg.value / totalVal) * drawablePx);
    const y = cursorY - h;
    cursorY = y - SEGMENT_GAP_PX;
    return {
      key: seg.key,
      color: seg.color,
      y,
      height: h,
      isTop: idx === raw.length - 1,
    };
  });
}

function buildSmoothLinePath(coords: Array<{ x: number; y: number }>): string {
  if (coords.length === 0) return '';
  if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`;
  let d = `M ${coords[0].x} ${coords[0].y}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[Math.max(0, i - 1)];
    const p1 = coords[i];
    const p2 = coords[i + 1];
    const p3 = coords[Math.min(coords.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

export function RevenueChart({ series, period, loading, error }: RevenueChartProps) {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const gradientId = useId();

  const points = series?.points ?? [];
  const previousPoints = series?.previousPoints ?? [];

  const { axis, hasAnyData, avg7Day, peakYearIndex } = useMemo(() => {
    const currentTotals = points.map(pointTotal);
    const prevTotals = previousPoints.map(pointTotal);
    const maxCurrent = currentTotals.length ? Math.max(...currentTotals) : 0;
    const maxPrev = prevTotals.length ? Math.max(...prevTotals) : 0;
    const maxOverall = Math.max(maxCurrent, maxPrev, 0);

    const avg =
      currentTotals.length > 0
        ? currentTotals.reduce((a, b) => a + b, 0) / currentTotals.length
        : 0;

    let maxIdx = -1;
    let maxVal = 0;
    currentTotals.forEach((v, idx) => {
      if (v > maxVal) {
        maxVal = v;
        maxIdx = idx;
      }
    });

    return {
      axis: buildNiceAxis(maxOverall),
      hasAnyData: maxOverall > 0,
      avg7Day: avg,
      peakYearIndex: maxIdx,
    };
  }, [points, previousPoints]);

  const compareLabel =
    period === 'Ngày'
      ? 'Kỳ trước (7 ngày trước)'
      : period === 'Tháng'
        ? 'Cùng ngày tháng trước'
        : period === 'Quý'
          ? 'Cùng tháng quý trước'
          : 'Năm trước';

  if (loading) {
    return (
      <div className="rev-chart-shell">
        <div className="rev-chart-toolbar">
          <div className="rev-skeleton rev-skeleton-pill" />
          <div className="rev-skeleton rev-skeleton-btn" />
        </div>
        <div className="rev-skeleton-chart" aria-label="Đang tải biểu đồ doanh thu">
          {Array.from({ length: 12 }, (_, idx) => (
            <div
              key={idx}
              className="rev-skeleton"
              style={{ height: `${30 + ((idx * 17) % 60)}%` }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rev-chart-shell">
        <div className="rev-error" role="alert">
          <b>Không thể tải dữ liệu biểu đồ</b>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (points.length === 0 || !hasAnyData) {
    return (
      <div className="rev-chart-shell">
        <div className="rev-chart-toolbar">
          <span className="rev-unit">{axis.unitLabel}</span>
          {points.length > 0 && (
            <button
              type="button"
              className="rev-toggle-btn"
              onClick={() => setViewMode((m) => (m === 'chart' ? 'table' : 'chart'))}
            >
              {viewMode === 'chart' ? 'Xem dạng bảng' : 'Xem biểu đồ'}
            </button>
          )}
        </div>

        {viewMode === 'table' && points.length > 0 ? (
          <RevenueDataTable points={points} previousPoints={previousPoints} period={period} />
        ) : (
          <div className="rev-empty">
            <p>Không có doanh thu trong kỳ này</p>
            <small>{PERIOD_CAPTION[period]}</small>
          </div>
        )}
      </div>
    );
  }

  // Hệ tọa độ SVG cố định, co giãn theo container
  const SVG_W = 760;
  const SVG_H = 260;
  const PAD_LEFT = 54;
  const PAD_RIGHT = 18;
  const PAD_TOP = 24;
  const PAD_BOTTOM = 34;
  const PLOT_W = SVG_W - PAD_LEFT - PAD_RIGHT;
  const PLOT_H = SVG_H - PAD_TOP - PAD_BOTTOM;
  const BASELINE_Y = PAD_TOP + PLOT_H;

  const useBillion = axis.maxVnd >= 1_000_000_000;
  const colW = PLOT_W / points.length;
  const maxBarW = period === 'Quý' ? 76 : period === 'Ngày' ? 42 : 24;
  const barW = Math.max(6, Math.min(maxBarW, colW * 0.62));
  const selectedIdx =
    period === 'Ngày'
      ? typeof series?.selectedIndex === 'number' &&
        series.selectedIndex >= 0 &&
        series.selectedIndex < points.length
        ? series.selectedIndex
        : points.length - 1
      : -1;

  const yForValue = (val: number) => {
    const ratio = Math.max(0, Math.min(1, val / axis.maxVnd));
    return BASELINE_Y - ratio * PLOT_H;
  };

  const yearCoords = points.map((p, i) => ({
    x: PAD_LEFT + (points.length === 1 ? PLOT_W / 2 : (i * PLOT_W) / (points.length - 1)),
    y: yForValue(pointTotal(p)),
  }));

  const prevYearCoords = points.map((_, i) => ({
    x: PAD_LEFT + (points.length === 1 ? PLOT_W / 2 : (i * PLOT_W) / (points.length - 1)),
    y: yForValue(pointTotal(previousPoints[i])),
  }));

  const monthPrevCoords = points.map((_, i) => ({
    x: PAD_LEFT + i * colW + colW / 2,
    y: yForValue(pointTotal(previousPoints[i])),
  }));

  const hoveredPoint = hoverIndex != null ? points[hoverIndex] : null;
  const hoveredPrev = hoverIndex != null ? previousPoints[hoverIndex] : null;
  const hoveredCurrTotal = hoveredPoint ? pointTotal(hoveredPoint) : 0;
  const hoveredPrevTotal = hoveredPrev ? pointTotal(hoveredPrev) : 0;
  const hoveredDelta =
    hoveredPoint != null
      ? computeDeltaBadge(hoveredCurrTotal, hoveredPrev ? hoveredPrevTotal : null, period)
      : null;

  const tooltipLeftPct =
    hoverIndex != null
      ? period === 'Năm'
        ? ((yearCoords[hoverIndex]?.x ?? PAD_LEFT) / SVG_W) * 100
        : ((PAD_LEFT + hoverIndex * colW + colW / 2) / SVG_W) * 100
      : 0;

  return (
    <div className="rev-chart-shell">
      <div className="rev-chart-toolbar">
        <div className="rev-legend-bar">
          <span className="rev-legend-item">
            <i style={{ background: COLOR_BOOKING }} /> Lưu trú
          </span>
          <span className="rev-legend-item">
            <i style={{ background: COLOR_EXTRA }} /> Phụ thu
          </span>
          <span className="rev-legend-item">
            <i style={{ background: COLOR_PENALTY }} /> Phí phạt
          </span>
          {period === 'Ngày' ? (
            <span className="rev-legend-item rev-legend-dashed">
              <i /> TB 7 ngày ({formatShortMoney(avg7Day)})
            </span>
          ) : (
            <span className="rev-legend-item rev-legend-dashed">
              <i /> {compareLabel}
            </span>
          )}
        </div>

        <div className="rev-toolbar-right">
          <span className="rev-unit">{axis.unitLabel}</span>
          <button
            type="button"
            className="rev-toggle-btn"
            onClick={() => {
              setHoverIndex(null);
              setViewMode((m) => (m === 'chart' ? 'table' : 'chart'));
            }}
          >
            {viewMode === 'chart' ? 'Xem dạng bảng' : 'Xem biểu đồ'}
          </button>
        </div>
      </div>

      {viewMode === 'table' ? (
        <RevenueDataTable points={points} previousPoints={previousPoints} period={period} />
      ) : (
        <div
          className="rev-svg-wrap"
          onMouseLeave={() => setHoverIndex(null)}
        >
          <svg
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            className="rev-svg"
            role="img"
            aria-label={`Biểu đồ doanh thu theo ${period}`}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--green)" stopOpacity="0.24" />
                <stop offset="100%" stopColor="var(--green)" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {/* Lưới ngang nhạt + nhãn trục Y */}
            {axis.ticks.map((tick) => {
              const y = yForValue(tick);
              return (
                <g key={tick}>
                  <line
                    x1={PAD_LEFT}
                    y1={y}
                    x2={SVG_W - PAD_RIGHT}
                    y2={y}
                    stroke="var(--border)"
                    strokeWidth={tick === 0 ? 1.2 : 0.8}
                    strokeDasharray={tick === 0 ? undefined : '3 3'}
                  />
                  <text
                    x={PAD_LEFT - 8}
                    y={y + 3}
                    textAnchor="end"
                    fontSize="10"
                    fill="var(--muted)"
                  >
                    {formatAxisTick(tick, useBillion)}
                  </text>
                </g>
              );
            })}

            {/* Vùng nền hover cho từng mốc */}
            {hoverIndex != null && period !== 'Năm' && (
              <rect
                x={PAD_LEFT + hoverIndex * colW}
                y={PAD_TOP}
                width={colW}
                height={PLOT_H}
                fill="rgba(33, 78, 61, 0.05)"
                rx={4}
              />
            )}
            {hoverIndex != null && period === 'Năm' && (
              <line
                x1={yearCoords[hoverIndex].x}
                y1={PAD_TOP}
                x2={yearCoords[hoverIndex].x}
                y2={BASELINE_Y}
                stroke="var(--border)"
                strokeWidth={1.2}
                strokeDasharray="3 3"
              />
            )}

            {/* Biểu đồ theo từng kỳ */}
            {period === 'Năm' ? (
              <g>
                {/* Vùng tô gradient năm nay */}
                <path
                  d={`${buildSmoothLinePath(yearCoords)} L ${yearCoords[yearCoords.length - 1].x} ${BASELINE_Y} L ${yearCoords[0].x} ${BASELINE_Y} Z`}
                  fill={`url(#${gradientId})`}
                />
                {/* Đường nét đứt năm trước */}
                {previousPoints.length === points.length && (
                  <path
                    d={buildSmoothLinePath(prevYearCoords)}
                    fill="none"
                    stroke="var(--muted)"
                    strokeWidth={2}
                    strokeDasharray="5 4"
                    opacity={0.75}
                  />
                )}
                {/* Đường chính năm nay */}
                <path
                  d={buildSmoothLinePath(yearCoords)}
                  fill="none"
                  stroke="var(--green)"
                  strokeWidth={2.6}
                />

                {/* Các điểm dữ liệu & đỉnh cao nhất */}
                {yearCoords.map((pt, i) => {
                  const isPeak = i === peakYearIndex && pointTotal(points[i]) > 0;
                  const isHover = i === hoverIndex;
                  return (
                    <g key={points[i].label}>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isPeak ? 5 : isHover ? 4.5 : 3}
                        fill={isPeak ? 'var(--gold)' : 'var(--green)'}
                        stroke="#ffffff"
                        strokeWidth={1.5}
                      />
                      {isPeak && (
                        <g transform={`translate(${pt.x}, ${Math.max(PAD_TOP + 12, pt.y - 12)})`}>
                          <rect
                            x={-48}
                            y={-14}
                            width={96}
                            height={18}
                            rx={9}
                            fill="var(--green)"
                          />
                          <text
                            x={0}
                            y={-2}
                            textAnchor="middle"
                            fontSize="9.5"
                            fontWeight="600"
                            fill="#ffffff"
                          >
                            Đỉnh {points[i].label}: {formatShortMoney(pointTotal(points[i]))}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}
              </g>
            ) : (
              <g>
                {/* Cột chồng cho Ngày / Tháng / Quý */}
                {points.map((point, i) => {
                  const cx = PAD_LEFT + i * colW + colW / 2;
                  const barX = cx - barW / 2;
                  const segments = computeStackedSegments(point, BASELINE_Y, PLOT_H, axis.maxVnd);
                  const opacity =
                    period === 'Ngày' ? (i === selectedIdx ? 1 : 0.4) : 1;

                  return (
                    <g key={`${point.label}-${i}`} opacity={opacity}>
                      {segments.map((seg) =>
                        seg.isTop ? (
                          <path
                            key={seg.key}
                            d={roundedTopBarPath(barX, seg.y, barW, seg.height, BAR_TOP_RADIUS)}
                            fill={seg.color}
                          />
                        ) : (
                          <rect
                            key={seg.key}
                            x={barX}
                            y={seg.y}
                            width={barW}
                            height={seg.height}
                            fill={seg.color}
                          />
                        ),
                      )}

                      {/* Quý: vạch ngang nét đứt cùng tháng quý trước trên mỗi cột */}
                      {period === 'Quý' && previousPoints[i] != null && (
                        <line
                          x1={barX - 6}
                          x2={barX + barW + 6}
                          y1={yForValue(pointTotal(previousPoints[i]))}
                          y2={yForValue(pointTotal(previousPoints[i]))}
                          stroke="#252B27"
                          strokeWidth={2}
                          strokeDasharray="4 3"
                        />
                      )}
                    </g>
                  );
                })}

                {/* Ngày: đường nét đứt ngang trung bình 7 ngày */}
                {period === 'Ngày' && avg7Day > 0 && (
                  <g>
                    <line
                      x1={PAD_LEFT}
                      x2={SVG_W - PAD_RIGHT}
                      y1={yForValue(avg7Day)}
                      y2={yForValue(avg7Day)}
                      stroke="var(--muted)"
                      strokeWidth={1.6}
                      strokeDasharray="5 4"
                    />
                    <text
                      x={SVG_W - PAD_RIGHT - 4}
                      y={Math.max(PAD_TOP + 10, yForValue(avg7Day) - 5)}
                      textAnchor="end"
                      fontSize="9.5"
                      fontWeight="600"
                      fill="var(--muted)"
                    >
                      TB 7 ngày: {formatShortMoney(avg7Day)}
                    </text>
                  </g>
                )}

                {/* Tháng: đường nét đứt cùng ngày của tháng trước */}
                {period === 'Tháng' && previousPoints.length > 0 && (
                  <polyline
                    fill="none"
                    stroke="var(--muted)"
                    strokeWidth={1.8}
                    strokeDasharray="5 4"
                    points={monthPrevCoords.map((c) => `${c.x},${c.y}`).join(' ')}
                  />
                )}
              </g>
            )}

            {/* Nhãn trục X */}
            {points.map((point, i) => {
              const showLabel =
                points.length <= 20 || i % 2 === 0 || i === points.length - 1;
              if (!showLabel) return null;

              const x =
                period === 'Năm'
                  ? yearCoords[i].x
                  : PAD_LEFT + i * colW + colW / 2;
              const isSelectedDay = period === 'Ngày' && i === selectedIdx;

              return (
                <text
                  key={`x-${point.label}-${i}`}
                  x={x}
                  y={SVG_H - 10}
                  textAnchor="middle"
                  fontSize={period === 'Ngày' ? '10' : '9.5'}
                  fontWeight={isSelectedDay ? '700' : '500'}
                  fill={isSelectedDay ? 'var(--green)' : 'var(--muted)'}
                >
                  {point.label}
                </text>
              );
            })}

            {/* Vùng bắt sự kiện hover vô hình */}
            {points.map((point, i) => {
              const hitX =
                period === 'Năm'
                  ? Math.max(PAD_LEFT, yearCoords[i].x - PLOT_W / (points.length * 2))
                  : PAD_LEFT + i * colW;
              const hitW =
                period === 'Năm' ? PLOT_W / points.length : colW;

              return (
                <rect
                  key={`hit-${point.label}-${i}`}
                  x={hitX}
                  y={PAD_TOP}
                  width={hitW}
                  height={PLOT_H + PAD_BOTTOM}
                  fill="transparent"
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setHoverIndex(i)}
                  onFocus={() => setHoverIndex(i)}
                />
              );
            })}
          </svg>

          {hoveredPoint && (
            <div
              className="rev-tooltip"
              style={{
                left: `${Math.min(78, Math.max(22, tooltipLeftPct))}%`,
              }}
            >
              <div className="rev-tooltip-title">{hoveredPoint.label}</div>
              <div className="rev-tooltip-row">
                <span><i style={{ background: COLOR_BOOKING }} />Lưu trú</span>
                <b>{formatMoneyVnd(hoveredPoint.doanhThuBooking)}</b>
              </div>
              <div className="rev-tooltip-row">
                <span><i style={{ background: COLOR_EXTRA }} />Phụ thu</span>
                <b>{formatMoneyVnd(hoveredPoint.doanhThuPhuThu)}</b>
              </div>
              <div className="rev-tooltip-row">
                <span><i style={{ background: COLOR_PENALTY }} />Phí phạt</span>
                <b>{formatMoneyVnd(hoveredPoint.doanhThuPhiPhat)}</b>
              </div>
              <div className="rev-tooltip-total">
                <span>Tổng kỳ này</span>
                <b>{formatMoneyVnd(hoveredCurrTotal)}</b>
              </div>
              <div className="rev-tooltip-prev">
                <span>{compareLabel}</span>
                <span>
                  {formatMoneyVnd(hoveredPrevTotal)}
                  {hoveredDelta && hoveredDelta.text !== '—' ? ` (${hoveredDelta.text})` : ''}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      <p className="rev-chart-caption">{PERIOD_CAPTION[period]}</p>
    </div>
  );
}

function RevenueDataTable({
  points,
  previousPoints,
  period,
}: {
  points: RevenuePointDTO[];
  previousPoints: RevenuePointDTO[];
  period: RevenuePeriod;
}) {
  return (
    <div className="rev-table-wrap">
      <table>
        <thead>
          <tr>
            <th>Mốc</th>
            <th>Lưu trú</th>
            <th>Phụ thu</th>
            <th>Phí phạt</th>
            <th>Tổng kỳ này</th>
            <th>Kỳ trước</th>
            <th>Chênh lệch</th>
          </tr>
        </thead>
        <tbody>
          {points.map((p, idx) => {
            const curr = pointTotal(p);
            const prevPoint = previousPoints[idx];
            const prev = prevPoint ? pointTotal(prevPoint) : 0;
            const delta = computeDeltaBadge(curr, prevPoint ? prev : null, period);
            return (
              <tr key={`${p.label}-${idx}`}>
                <td><b>{p.label}</b></td>
                <td>{formatMoneyVnd(p.doanhThuBooking)}</td>
                <td>{formatMoneyVnd(p.doanhThuPhuThu)}</td>
                <td>{formatMoneyVnd(p.doanhThuPhiPhat)}</td>
                <td><b>{formatMoneyVnd(curr)}</b></td>
                <td>{formatMoneyVnd(prev)}</td>
                <td>
                  <span className={`kpi-delta ${delta.direction}`}>
                    {delta.symbol} {delta.text}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
