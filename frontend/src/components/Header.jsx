/**
 * Header — Dashboard title bar with live status badge.
 */
export default function Header() {
  return (
    <header className="header" id="dashboard-header">
      <div>
        <div className="header__title">
          <span>COVID-19</span>&nbsp;Analytics Dashboard
        </div>
        <div className="header__subtitle">
          Real-time insights from the OWID global dataset
        </div>
      </div>
      <div className="header__badge">
        <span className="header__badge-dot" />
        OWID DATASET
      </div>
    </header>
  );
}
