/**
 * BoxPlotChart — Custom SVG box-and-whisker plot grouped by continent.
 * Recharts doesn't have a native box plot, so we render SVG directly.
 */
import { useMemo } from 'react';
import LoadingSpinner from './LoadingSpinner';
import { formatNumber } from '../utils/formatters';

const COLORS = [
  '#00d4ff', '#7b2ff7', '#ff2d7c', '#10b981', '#f59e0b', '#ec4899',
];

export default function BoxPlotChart({ data, loading }) {
  if (loading) return <LoadingSpinner message="Computing statistics…" />;
  if (!data?.data?.length) return <div className="no-data">No box plot data</div>;

  const groups = data.data;

  // SVG dimensions
  const width = 700;
  const height = 320;
  const padding = { top: 30, right: 30, bottom: 50, left: 70 };
  const plotW = width - padding.left - padding.right;
  const plotH = height - padding.top - padding.bottom;

  // Compute global min/max for y-axis
  const allValues = groups.flatMap((g) => [
    g.whisker_low, g.whisker_high, ...g.outliers,
  ]);
  const yMin = Math.min(...allValues) * 0.95;
  const yMax = Math.max(...allValues) * 1.05;

  const yScale = (v) => padding.top + plotH - ((v - yMin) / (yMax - yMin)) * plotH;

  const boxWidth = Math.min(60, plotW / groups.length - 20);

  // Y-axis ticks
  const tickCount = 6;
  const yTicks = Array.from({ length: tickCount }, (_, i) =>
    yMin + (i / (tickCount - 1)) * (yMax - yMin)
  );

  return (
    <div className="chart-container" style={{ overflow: 'visible' }}>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: '100%' }}>
        {/* Grid lines */}
        {yTicks.map((tick, i) => (
          <line
            key={i}
            x1={padding.left}
            x2={width - padding.right}
            y1={yScale(tick)}
            y2={yScale(tick)}
            stroke="rgba(255,255,255,0.04)"
            strokeDasharray="4 4"
          />
        ))}

        {/* Y-axis labels */}
        {yTicks.map((tick, i) => (
          <text
            key={i}
            x={padding.left - 10}
            y={yScale(tick) + 4}
            textAnchor="end"
            fill="#4a5280"
            fontSize="10"
            fontFamily="Inter, sans-serif"
          >
            {formatNumber(Math.round(tick), true)}
          </text>
        ))}

        {/* Box plots */}
        {groups.map((g, i) => {
          const cx = padding.left + (i + 0.5) * (plotW / groups.length);
          const color = COLORS[i % COLORS.length];

          return (
            <g key={g.group}>
              {/* Whisker line */}
              <line
                x1={cx} y1={yScale(g.whisker_high)}
                x2={cx} y2={yScale(g.whisker_low)}
                className="boxplot-whisker"
              />
              {/* Top cap */}
              <line
                x1={cx - boxWidth / 4} y1={yScale(g.whisker_high)}
                x2={cx + boxWidth / 4} y2={yScale(g.whisker_high)}
                className="boxplot-cap"
              />
              {/* Bottom cap */}
              <line
                x1={cx - boxWidth / 4} y1={yScale(g.whisker_low)}
                x2={cx + boxWidth / 4} y2={yScale(g.whisker_low)}
                className="boxplot-cap"
              />
              {/* Box (Q1–Q3) */}
              <rect
                x={cx - boxWidth / 2}
                y={yScale(g.q3)}
                width={boxWidth}
                height={yScale(g.q1) - yScale(g.q3)}
                rx={4}
                fill={color}
                fillOpacity={0.15}
                stroke={color}
                strokeWidth={1.5}
              />
              {/* Median line */}
              <line
                x1={cx - boxWidth / 2}
                y1={yScale(g.median)}
                x2={cx + boxWidth / 2}
                y2={yScale(g.median)}
                stroke="#ff2d7c"
                strokeWidth={2.5}
              />
              {/* Outliers */}
              {g.outliers.slice(0, 20).map((o, j) => (
                <circle
                  key={j}
                  cx={cx + (Math.random() - 0.5) * boxWidth * 0.5}
                  cy={yScale(o)}
                  r={3}
                  className="boxplot-outlier"
                />
              ))}
              {/* Label */}
              <text
                x={cx}
                y={height - 15}
                className="boxplot-label"
                fill="#8892b0"
              >
                {g.group}
              </text>
              {/* Count */}
              <text
                x={cx}
                y={height - 2}
                className="boxplot-label"
                fill="#4a5280"
                fontSize="9"
              >
                n={g.count}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
