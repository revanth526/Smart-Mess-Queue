import React, { useState } from 'react';
import { ChartBarIcon } from '../../common/Icons.jsx';

/**
 * Format a meal type string to Title Case (e.g., 'BREAKFAST' -> 'Breakfast')
 */
function formatMealType(meal) {
  if (!meal) return '';
  return meal.charAt(0).toUpperCase() + meal.slice(1).toLowerCase();
}

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/**
 * Format a date string (YYYY-MM-DD) to a compact human-friendly label (e.g. 'Oct 6')
 */
function formatDateLabel(dateStr) {
  if (!dateStr) return '';
  const parts = String(dateStr).split('-');
  if (parts.length === 3) {
    const m = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    if (m >= 0 && m < 12 && !isNaN(d)) {
      return `${MONTH_NAMES[m]} ${d}`;
    }
  }
  return dateStr;
}

/**
 * Calculate nice ceiling number for Y-axis scaling
 */
function calculateNiceMax(rawMax, defaultMax = 10) {
  if (!rawMax || rawMax <= 0) return defaultMax;
  const target = rawMax * 1.15;
  if (target <= 10) return 10;
  if (target <= 25) return 25;
  if (target <= 50) return 50;
  if (target <= 100) return 100;
  if (target <= 200) return 200;
  if (target <= 500) return 500;
  const magnitude = Math.pow(10, Math.floor(Math.log10(target)));
  return Math.ceil(target / magnitude) * magnitude;
}

/**
 * Chart 1: Grouped Bar Chart comparing Prepared vs Served vs Wasted by meal session
 */
function MealComparisonBarChart({ byMeal = [] }) {
  const [hoveredBar, setHoveredBar] = useState(null);

  const validMeals = byMeal.filter(
    (m) => m && (m.totalPreparedKg > 0 || m.totalServedKg > 0 || m.totalWastedKg > 0),
  );

  const displayMeals = validMeals.length > 0 ? validMeals : byMeal;
  const hasData = displayMeals.some(
    (m) => m && (m.totalPreparedKg > 0 || m.totalServedKg > 0 || m.totalWastedKg > 0),
  );

  if (!hasData) {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-mess-border bg-mess-bg/50 p-6 text-center">
        <ChartBarIcon size={28} className="text-mess-inkMuted mb-2" />
        <p className="text-xs font-medium text-mess-inkSecondary">No meal session records found</p>
        <p className="text-[11px] text-mess-inkMuted mt-0.5">
          Log food preparation and waste to populate this chart.
        </p>
      </div>
    );
  }

  const svgWidth = 520;
  const svgHeight = 280;
  const padding = { top: 30, right: 20, bottom: 45, left: 50 };
  const plotWidth = svgWidth - padding.left - padding.right;
  const plotHeight = svgHeight - padding.top - padding.bottom;

  const rawMax = Math.max(
    ...displayMeals.flatMap((m) => [
      m.totalPreparedKg || 0,
      m.totalServedKg || 0,
      m.totalWastedKg || 0,
    ]),
  );
  const yMax = calculateNiceMax(rawMax, 10);
  const yTicks = [0, yMax * 0.25, yMax * 0.5, yMax * 0.75, yMax];

  const groupWidth = plotWidth / displayMeals.length;
  const barWidth = Math.min(24, Math.max(12, (groupWidth - 36) / 3));
  const barGap = 3;

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        className="w-full h-auto overflow-visible select-none"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Meal-wise Prepared vs Served vs Wasted bar chart"
      >
        {/* Horizontal gridlines and Y-axis labels */}
        {yTicks.map((tickVal) => {
          const y = padding.top + plotHeight - (tickVal / yMax) * plotHeight;
          return (
            <g key={tickVal}>
              <line
                x1={padding.left}
                y1={y}
                x2={padding.left + plotWidth}
                y2={y}
                stroke="rgba(52, 64, 84, 0.12)"
                strokeDasharray={tickVal === 0 ? 'none' : '3 3'}
                strokeWidth={tickVal === 0 ? '1.5' : '1'}
              />
              <text
                x={padding.left - 8}
                y={y + 3.5}
                textAnchor="end"
                className="text-[10px] fill-mess-inkMuted font-mono"
              >
                {tickVal >= 1000 ? `${(tickVal / 1000).toFixed(1)}t` : `${Math.round(tickVal)}`}
              </text>
            </g>
          );
        })}

        {/* Y Axis unit label */}
        <text
          x={padding.left}
          y={padding.top - 12}
          textAnchor="start"
          className="text-[10px] fill-mess-inkMuted font-mono"
        >
          kg
        </text>

        {/* Grouped Bars */}
        {displayMeals.map((meal, groupIdx) => {
          const groupCenterX = padding.left + groupIdx * groupWidth + groupWidth / 2;
          const startX = groupCenterX - (3 * barWidth + 2 * barGap) / 2;

          const metrics = [
            {
              type: 'Prepared',
              value: meal.totalPreparedKg || 0,
              color: '#475467',
              hoverColor: '#344054',
            },
            {
              type: 'Served',
              value: meal.totalServedKg || 0,
              color: '#6B9B75',
              hoverColor: '#2F5E3B',
            },
            {
              type: 'Wasted',
              value: meal.totalWastedKg || 0,
              color: '#F28C28',
              hoverColor: '#E07B1A',
            },
          ];

          return (
            <g key={meal.mealType || groupIdx}>
              {metrics.map((metric, metricIdx) => {
                const barX = startX + metricIdx * (barWidth + barGap);
                const barHeight = Math.max(0, (metric.value / yMax) * plotHeight);
                const barY = padding.top + plotHeight - barHeight;
                const isHovered =
                  hoveredBar?.groupIdx === groupIdx && hoveredBar?.metricIdx === metricIdx;

                return (
                  <g key={metric.type}>
                    <rect
                      x={barX}
                      y={barY}
                      width={barWidth}
                      height={barHeight}
                      rx="3"
                      ry="3"
                      fill={isHovered ? metric.hoverColor : metric.color}
                      className="transition-colors duration-150 cursor-pointer"
                      onMouseEnter={() =>
                        setHoveredBar({
                          groupIdx,
                          metricIdx,
                          mealType: meal.mealType,
                          metric: metric.type,
                          value: metric.value,
                          wastePct: meal.wastePercentage,
                          x: barX + barWidth / 2,
                          y: barY,
                        })
                      }
                      onMouseLeave={() => setHoveredBar(null)}
                    />
                    {barHeight > 18 && (
                      <text
                        x={barX + barWidth / 2}
                        y={barY - 4}
                        textAnchor="middle"
                        className="text-[9px] fill-mess-inkSecondary font-mono font-medium"
                      >
                        {metric.value >= 100 ? Math.round(metric.value) : metric.value.toFixed(1)}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* X Axis meal label */}
              <text
                x={groupCenterX}
                y={padding.top + plotHeight + 20}
                textAnchor="middle"
                className="text-xs font-medium fill-mess-ink"
              >
                {formatMealType(meal.mealType)}
              </text>
              <text
                x={groupCenterX}
                y={padding.top + plotHeight + 33}
                textAnchor="middle"
                className="text-[10px] font-mono fill-mess-inkMuted"
              >
                {meal.wastePercentage ?? 0}% waste
              </text>
            </g>
          );
        })}
      </svg>

      {/* Floating Hover Tooltip */}
      {hoveredBar && (
        <div
          className="pointer-events-none absolute z-20 rounded-lg bg-mess-ink px-2.5 py-1.5 text-xs text-mess-surface shadow-[0_8px_24px_rgba(29,41,57,0.16)] -translate-x-1/2 -translate-y-full mb-2"
          style={{
            left: `${(hoveredBar.x / svgWidth) * 100}%`,
            top: `${(hoveredBar.y / svgHeight) * 100}%`,
          }}
        >
          <div className="font-medium text-mess-surface/90">
            {formatMealType(hoveredBar.mealType)} — {hoveredBar.metric}
          </div>
          <div className="text-mess-accent font-mono font-medium text-sm tabular-nums">
            {hoveredBar.value} kg
          </div>
          {hoveredBar.metric === 'Wasted' && (
            <div className="text-[10px] text-mess-surface/75 font-mono">
              Waste rate: {hoveredBar.wastePct}%
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Chart 2: Responsive SVG Line Chart showing daily food waste trend over time
 */
function DailyWasteTrendLineChart({ byDate = [] }) {
  const [hoveredPoint, setHoveredPoint] = useState(null);

  const sortedData = [...byDate].sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  const hasData =
    sortedData.length > 0 &&
    sortedData.some((d) => (d.totalWastedKg || 0) > 0 || (d.totalPreparedKg || 0) > 0);

  if (!hasData) {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-mess-border bg-mess-bg/50 p-6 text-center">
        <ChartBarIcon size={28} className="text-mess-inkMuted mb-2" />
        <p className="text-xs font-medium text-mess-inkSecondary">
          No chronological trend data found
        </p>
        <p className="text-[11px] text-mess-inkMuted mt-0.5">
          Daily waste data points will appear as meal records accumulate.
        </p>
      </div>
    );
  }

  const svgWidth = 520;
  const svgHeight = 280;
  const padding = { top: 30, right: 25, bottom: 45, left: 50 };
  const plotWidth = svgWidth - padding.left - padding.right;
  const plotHeight = svgHeight - padding.top - padding.bottom;

  const rawMax = Math.max(...sortedData.map((d) => d.totalWastedKg || 0));
  const yMax = calculateNiceMax(rawMax, 10);
  const yTicks = [0, yMax * 0.25, yMax * 0.5, yMax * 0.75, yMax];

  const pointCount = sortedData.length;
  const stepX = pointCount > 1 ? plotWidth / (pointCount - 1) : plotWidth / 2;

  const points = sortedData.map((d, i) => {
    const x = pointCount > 1 ? padding.left + i * stepX : padding.left + plotWidth / 2;
    const y = padding.top + plotHeight - ((d.totalWastedKg || 0) / yMax) * plotHeight;
    return { x, y, data: d };
  });

  const linePathD = points.reduce((acc, pt, i) => {
    return i === 0 ? `M ${pt.x} ${pt.y}` : `${acc} L ${pt.x} ${pt.y}`;
  }, '');

  const areaPathD =
    points.length > 1
      ? `${linePathD} L ${points[points.length - 1].x} ${padding.top + plotHeight} L ${points[0].x} ${padding.top + plotHeight} Z`
      : '';

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        className="w-full h-auto overflow-visible select-none"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Daily Food Waste Trend line chart"
      >
        {/* Horizontal gridlines */}
        {yTicks.map((tickVal) => {
          const y = padding.top + plotHeight - (tickVal / yMax) * plotHeight;
          return (
            <g key={tickVal}>
              <line
                x1={padding.left}
                y1={y}
                x2={padding.left + plotWidth}
                y2={y}
                stroke="rgba(52, 64, 84, 0.12)"
                strokeDasharray={tickVal === 0 ? 'none' : '3 3'}
                strokeWidth={tickVal === 0 ? '1.5' : '1'}
              />
              <text
                x={padding.left - 8}
                y={y + 3.5}
                textAnchor="end"
                className="text-[10px] fill-mess-inkMuted font-mono"
              >
                {tickVal >= 1000 ? `${(tickVal / 1000).toFixed(1)}t` : `${Math.round(tickVal)}`}
              </text>
            </g>
          );
        })}

        {/* Y Axis unit label */}
        <text
          x={padding.left}
          y={padding.top - 12}
          textAnchor="start"
          className="text-[10px] fill-mess-inkMuted font-mono"
        >
          kg wasted
        </text>

        {/* Subtle flat tint under trend line */}
        {areaPathD && <path d={areaPathD} fill="#F28C28" fillOpacity="0.10" />}

        {/* Trend Line */}
        {linePathD && (
          <path
            d={linePathD}
            fill="none"
            stroke="#F28C28"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Active Vertical Guideline on hover */}
        {hoveredPoint && (
          <line
            x1={hoveredPoint.x}
            y1={padding.top}
            x2={hoveredPoint.x}
            y2={padding.top + plotHeight}
            stroke="#B85D0B"
            strokeDasharray="2 2"
            strokeWidth="1"
          />
        )}

        {/* Data Point Circles */}
        {points.map((pt, i) => {
          const isHovered = hoveredPoint?.i === i;
          return (
            <g key={pt.data.date || i}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r="14"
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setHoveredPoint({ ...pt, i })}
                onMouseLeave={() => setHoveredPoint(null)}
              />
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isHovered ? 5.5 : 3.5}
                fill="#FFFFFF"
                stroke="#F28C28"
                strokeWidth={isHovered ? 2.5 : 2}
                className="pointer-events-none"
              />
            </g>
          );
        })}

        {/* X Axis Date Labels */}
        {points.map((pt, i) => {
          const skipInterval = Math.max(1, Math.ceil(points.length / 6));
          const isKeyTick = i === 0 || i === points.length - 1 || i % skipInterval === 0;
          if (!isKeyTick) return null;

          return (
            <text
              key={pt.data.date || i}
              x={pt.x}
              y={padding.top + plotHeight + 20}
              textAnchor="middle"
              className="text-[10px] font-mono fill-mess-inkMuted"
            >
              {formatDateLabel(pt.data.date)}
            </text>
          );
        })}
      </svg>

      {/* Floating Hover Tooltip */}
      {hoveredPoint && (
        <div
          className="pointer-events-none absolute z-20 rounded-lg bg-mess-ink px-3 py-2 text-xs text-mess-surface shadow-[0_8px_24px_rgba(29,41,57,0.16)] -translate-x-1/2 -translate-y-full mb-2"
          style={{
            left: `${(hoveredPoint.x / svgWidth) * 100}%`,
            top: `${(hoveredPoint.y / svgHeight) * 100}%`,
          }}
        >
          <div className="font-medium text-mess-surface/90 border-b border-white/15 pb-1 mb-1">
            {formatDateLabel(hoveredPoint.data.date)} ({hoveredPoint.data.date})
          </div>
          <div className="flex justify-between gap-3 text-[11px] font-mono tabular-nums">
            <span className="text-mess-surface/70 font-sans">Food Wasted:</span>
            <span className="font-medium text-mess-accent">{hoveredPoint.data.totalWastedKg} kg</span>
          </div>
          <div className="flex justify-between gap-3 text-[11px] font-mono tabular-nums">
            <span className="text-mess-surface/70 font-sans">Food Prepared:</span>
            <span className="font-medium text-mess-surface">
              {hoveredPoint.data.totalPreparedKg} kg
            </span>
          </div>
          <div className="flex justify-between gap-3 text-[11px] font-mono tabular-nums">
            <span className="text-mess-surface/70 font-sans">Waste Rate:</span>
            <span className="font-medium text-mess-surface">
              {hoveredPoint.data.wastePercentage}%
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Reusable FoodWasteCharts Component
 */
export function FoodWasteCharts({ analytics, isLoading, error }) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-80 rounded-xl border border-mess-border bg-mess-surface p-6 animate-pulse">
          <div className="h-4 w-48 bg-mess-raised rounded mb-2" />
          <div className="h-3 w-64 bg-mess-raised/60 rounded mb-6" />
          <div className="h-48 bg-mess-bg rounded-lg" />
        </div>
        <div className="h-80 rounded-xl border border-mess-border bg-mess-surface p-6 animate-pulse">
          <div className="h-4 w-48 bg-mess-raised rounded mb-2" />
          <div className="h-3 w-64 bg-mess-raised/60 rounded mb-6" />
          <div className="h-48 bg-mess-bg rounded-lg" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-mess-negative">
        <p className="font-medium">Unable to display food waste charts</p>
        <p className="text-xs text-mess-negative/90 mt-1">
          {error.message || 'Failed to load visual analytics metrics from the server.'}
        </p>
      </div>
    );
  }

  const byMeal = analytics?.byMeal || [];
  const byDate = analytics?.byDate || [];

  return (
    <div className="space-y-4" data-testid="food-waste-charts-section">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-medium text-mess-ink">Visual Waste Analytics</h3>
          <p className="text-xs text-mess-inkMuted">
            Real-time comparative metrics and chronological waste trends based on verified food logs.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Grouped Bar Chart (Meal-wise Comparison) */}
        <div
          data-testid="chart-meal-comparison"
          className="flex flex-col justify-between rounded-xl border border-mess-border bg-mess-surface p-5 shadow-[0_1px_2px_rgba(29,41,57,0.05)]"
        >
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-mess-border pb-3 mb-3">
              <div>
                <h4 className="text-sm font-medium text-mess-ink">Meal-wise Food Comparison</h4>
                <p className="text-xs text-mess-inkMuted">Prepared vs. Served vs. Wasted (kg)</p>
              </div>

              {/* Legend */}
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="flex items-center gap-1.5 font-medium text-mess-inkSecondary">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#475467] inline-block" />
                  Prepared
                </span>
                <span className="flex items-center gap-1.5 font-medium text-mess-inkSecondary">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#6B9B75] inline-block" />
                  Served
                </span>
                <span className="flex items-center gap-1.5 font-medium text-mess-inkSecondary">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#F28C28] inline-block" />
                  Wasted
                </span>
              </div>
            </div>

            <MealComparisonBarChart byMeal={byMeal} />
          </div>

          <div className="border-t border-mess-border pt-3 mt-2 flex items-center justify-between text-[11px] text-mess-inkMuted font-mono">
            <span>Grouped by physical meal session</span>
            <span>Unit: Kilograms (kg)</span>
          </div>
        </div>

        {/* Chart 2: Line Chart (Daily Waste Trend) */}
        <div
          data-testid="chart-daily-trend"
          className="flex flex-col justify-between rounded-xl border border-mess-border bg-mess-surface p-5 shadow-[0_1px_2px_rgba(29,41,57,0.05)]"
        >
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-mess-border pb-3 mb-3">
              <div>
                <h4 className="text-sm font-medium text-mess-ink">Daily Food Waste Trend</h4>
                <p className="text-xs text-mess-inkMuted">Chronological daily waste tracking</p>
              </div>

              <div className="flex items-center gap-1.5 text-xs font-medium text-mess-inkSecondary">
                <span className="h-2.5 w-2.5 rounded-full bg-[#F28C28] inline-block" />
                Food Wasted (kg)
              </div>
            </div>

            <DailyWasteTrendLineChart byDate={byDate} />
          </div>

          <div className="border-t border-mess-border pt-3 mt-2 flex items-center justify-between text-[11px] text-mess-inkMuted font-mono">
            <span>Hover on data points to view exact quantities</span>
            <span>Sorted chronologically</span>
          </div>
        </div>
      </div>
    </div>
  );
}
