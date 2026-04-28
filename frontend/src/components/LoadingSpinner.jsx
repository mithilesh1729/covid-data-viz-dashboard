/**
 * LoadingSpinner — Animated spinner with optional message.
 */
export default function LoadingSpinner({ message = 'Loading data…' }) {
  return (
    <div className="spinner-wrapper">
      <div className="spinner" />
      <span className="spinner-text">{message}</span>
    </div>
  );
}
