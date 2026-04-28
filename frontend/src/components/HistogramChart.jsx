/**
 * HistogramChart — Bar chart rendering histogram bins from the API.
 */
import { useState } from 'react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Cell,
} from 'recharts';
import LoadingSpinner from './LoadingSpinner';
import { formatNumber } from '../utils/formatters';

const METRICS = [
  { value: 'total_cases_per_million', label: 'Cases / Million' },
  { value: 'total_deaths_per_million', label: 'Deaths / Million' },
  { value: 'total_cases_per_100k', label: 'Cases / 100K' },
  { value: 'total_deaths_per_100k', label: 'Deaths / 100K' },
];

export default function HistogramChart({ data, loading, onMetricChange, metric }) {
  if (loading) return <LoadingSpinner message="Computing distribution…" />;
  if (!data?.data?.length) return <div className="no-data">No distribution data</div>;

  const maxCount = Math.max(...data.data.map((d) => d.count));

  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    const d = payload[0].payload;
    return (
      <div style={{
        background: 'rgba(12, 18, 49, 0.95)',
        border: '1px solid rgba(0, 212, 255, 0.2)',
        borderRadius: '8px',
        padding: '12px 16px',
        backdropFilter: 'blur(8px)',
        fontSize: '0.78rem',
      }}>
        <p style={{ fontWeight: 700, color: '#f0f4ff', marginBottom: 4 }}>
          Range: {d.label}
        </p>
        <p style={{ color: '#00d4ff' }}>
          Countries: {d.count}
        </p>
      </div>
    );
  };

  return (
    <>
      <div className="card__controls">
        <select
          id="histogram-metric-selector"
          value={metric}
          onChange={(e) => onMetricChange(e.target.value)}
        >
          {METRICS.map((m) => (
            <option key={m.value} value={m.value}>{m.label}</option>
          ))}
        </select>
        <span style={{ fontSize: '0.72rem', color: '#8892b0' }}>
          {data.total_countries} countries
        </span>
      </div>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data.data} margin={{ top: 10, right: 20, left: 10, bottom: 5 }}>
            <defs>
              <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00d4ff" stopOpacity={0.9} />
                <stop offset="100%" stopColor="#7b2ff7" stopOpacity={0.6} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis
              dataKey="label"
              tick={false}
              stroke="#4a5280"
            />
            <YAxis
              stroke="#4a5280"
              tick={{ fontSize: 11 }}
              label={{
                value: 'Countries',
                angle: -90,
                position: 'insideLeft',
                style: { fill: '#4a5280', fontSize: 11 },
              }}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
            <Bar dataKey="count" radius={[4, 4, 0, 0]} animationDuration={800}>
              {data.data.map((entry, index) => (
                <Cell
                  key={index}
                  fill="url(#barGradient)"
                  fillOpacity={0.4 + 0.6 * (entry.count / maxCount)}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </>
  );
}
