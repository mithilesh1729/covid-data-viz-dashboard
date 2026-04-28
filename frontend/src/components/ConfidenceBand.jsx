/**
 * ConfidenceBand — Area chart showing mean ± 95% CI for a continent.
 */
import {
  ResponsiveContainer, AreaChart, Area, Line, XAxis, YAxis,
  CartesianGrid, Tooltip,
} from 'recharts';
import LoadingSpinner from './LoadingSpinner';
import { formatNumber, formatDateShort } from '../utils/formatters';
import { useMemo } from 'react';

export default function ConfidenceBand({ data, loading, continent }) {
  // Downsample if needed
  const chartData = useMemo(() => {
    if (!data?.data) return [];
    const raw = data.data;
    if (raw.length <= 600) return raw;
    const step = Math.ceil(raw.length / 600);
    return raw.filter((_, i) => i % step === 0);
  }, [data]);

  if (loading) return <LoadingSpinner message="Computing confidence intervals…" />;
  if (!chartData.length) return <div className="no-data">No confidence data available</div>;

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    const d = payload[0]?.payload;
    if (!d) return null;
    return (
      <div style={{
        background: 'rgba(12, 18, 49, 0.95)',
        border: '1px solid rgba(0, 212, 255, 0.2)',
        borderRadius: '8px',
        padding: '12px 16px',
        backdropFilter: 'blur(8px)',
        fontSize: '0.78rem',
      }}>
        <p style={{ fontWeight: 700, color: '#f0f4ff', marginBottom: 4 }}>{label}</p>
        <p style={{ color: '#00d4ff' }}>Mean: {formatNumber(d.mean, true)}</p>
        <p style={{ color: '#8892b0' }}>
          95% CI: [{formatNumber(d.ci_lower, true)} – {formatNumber(d.ci_upper, true)}]
        </p>
        <p style={{ color: '#4a5280', fontSize: '0.72rem' }}>
          n = {d.n_countries} countries
        </p>
      </div>
    );
  };

  return (
    <div className="chart-container chart-container--tall">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 5 }}>
          <defs>
            <linearGradient id="ciFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00d4ff" stopOpacity={0.2} />
              <stop offset="100%" stopColor="#00d4ff" stopOpacity={0.02} />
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

          {/* Upper bound (invisible line, used for fill reference) */}
          <Area
            type="monotone"
            dataKey="ci_upper"
            stroke="none"
            fill="url(#ciFill)"
            isAnimationActive={false}
          />
          {/* Lower bound — fills to the upper to create the band */}
          <Area
            type="monotone"
            dataKey="ci_lower"
            stroke="none"
            fill="var(--bg-primary)"
            isAnimationActive={false}
          />

          {/* Mean line (bold, on top) */}
          <Area
            type="monotone"
            dataKey="mean"
            stroke="#00d4ff"
            strokeWidth={2}
            fill="none"
            dot={false}
            isAnimationActive={true}
            animationDuration={1200}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
