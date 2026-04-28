/**
 * StatCard — KPI summary card with icon, label, and animated value.
 */
import { formatNumber } from '../utils/formatters';

export default function StatCard({ icon, label, value, variant = 'cases' }) {
  return (
    <div className="stat-card" id={`stat-card-${variant}`}>
      <div className={`stat-card__icon stat-card__icon--${variant}`}>
        {icon}
      </div>
      <div className="stat-card__label">{label}</div>
      <div className={`stat-card__value ${variant === 'deaths' ? 'stat-card__value--deaths' : ''}`}>
        {typeof value === 'number' ? formatNumber(value, true) : value}
      </div>
    </div>
  );
}
