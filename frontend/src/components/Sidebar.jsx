/**
 * Sidebar — Filters panel with country picker, date range, and continent pills.
 */

export default function Sidebar({
  countries,
  continents,
  selectedCountry,
  setSelectedCountry,
  selectedContinent,
  setSelectedContinent,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  isOpen,
  onClose,
}) {
  return (
    <>
      {/* Mobile overlay */}
      <div
        className={`sidebar-overlay ${isOpen ? 'sidebar-overlay--visible' : ''}`}
        onClick={onClose}
      />

      <aside className={`sidebar ${isOpen ? 'sidebar--open' : ''}`} id="sidebar">
        {/* Logo */}
        <div className="sidebar__logo">
          <div className="sidebar__logo-icon">C19</div>
          <div className="sidebar__logo-text">
            CovidViz
            <span>Data Visualization</span>
          </div>
        </div>

        {/* Country Selector */}
        <div className="sidebar__section">
          <div className="sidebar__label">Country</div>
          <select
            id="country-selector"
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value)}
          >
            {countries.map((c) => (
              <option key={c.iso_code} value={c.iso_code}>
                {c.location}
              </option>
            ))}
          </select>
        </div>

        {/* Date Range */}
        <div className="sidebar__section">
          <div className="sidebar__label">Start Date</div>
          <input
            id="start-date"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div className="sidebar__section">
          <div className="sidebar__label">End Date</div>
          <input
            id="end-date"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>

        {/* Continent Pills */}
        <div className="sidebar__section">
          <div className="sidebar__label">Continent</div>
          <div className="continent-pills">
            <button
              className={`continent-pill ${!selectedContinent ? 'continent-pill--active' : ''}`}
              onClick={() => setSelectedContinent('')}
            >
              All
            </button>
            {continents.map((c) => (
              <button
                key={c}
                className={`continent-pill ${selectedContinent === c ? 'continent-pill--active' : ''}`}
                onClick={() => setSelectedContinent(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </aside>
    </>
  );
}
