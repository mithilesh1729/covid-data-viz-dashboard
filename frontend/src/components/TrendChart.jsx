/**
 * TrendChart — Line chart showing raw daily cases (faded) + 7-day rolling average (bold).
 */
import { useMemo } from 'react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Brush, Legend,
} from 'recharts';
import LoadingSpinner from './LoadingSpinner';
import { formatNumber, formatDateShort } from '../utils/formatters';

export default function TrendChart({ data, loading, country }) {
  // Downsample for performance if > 1000 points
  const chartData = useMemo(() => {
    if (!data?.data) return [];
    const raw = data.data;
    if (raw.length <= 800) return raw;
    const step = Math.ceil(raw.length / 800);
    return raw.filter((_, i) => i % step === 0);
  }, [data]);

  if (loading) return <LoadingSpinner message="Loading trend data…" />;
  if (!chartData.length) return <div className="no-data">No trend data available</div>;

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{
        background: 'rgba(12, 18, 49, 0.95)',
        border: '1px solid rgba(0, 212, 255, 0.2)',
        borderRadius: '8px',
        padding: '12px 16px',
        backdropFilter: 'blur(8px)',
        fontSize: '0.78rem',
      }}>
        <p style={{ fontWeight: 700, marginBottom: 6, color: '#f0f4ff' }}>{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color, margin: '3px 0' }}>
            {p.name}: {formatNumber(Math.round(p.value))}
          </p>
        ))}
      </div>
    );
  };

  return (
    <div className="chart-container chart-container--tall">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 5 }}>
          <defs>
            <linearGradient id="gradientCyan" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#00d4ff" />
              <stop offset="100%" stopColor="#7b2ff7" />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
          <XAxis
            dataKey="date"
            tickFormatter={formatDateShort}
            stroke="#4a5280"
            tick={{ fontSize: 11 }}
            interval="preserveStartEnd"
          />
          <YAxis
            tickFormatter={(v) => formatNumber(v, true)}
            stroke="#4a5280"
            tick={{ fontSize: 11 }}
            width={55}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: '0.75rem', color: '#8892b0' }}
          />
          <Line
            type="monotone"
            dataKey="new_cases"
            name="Daily Cases"
            stroke="#00d4ff"
            strokeOpacity={0.2}
            strokeWidth={1}
            dot={false}
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="new_cases_7day_avg"
            name="7-Day Average"
            stroke="url(#gradientCyan)"
            strokeWidth={2.5}
            dot={false}
            isAnimationActive={true}
            animationDuration={1200}
          />
          <Brush
            dataKey="date"
            height={28}
            stroke="rgba(0,212,255,0.3)"
            fill="rgba(12,18,49,0.8)"
            tickFormatter={formatDateShort}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
