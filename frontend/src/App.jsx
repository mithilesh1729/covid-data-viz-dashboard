/**
 * App — Main dashboard layout orchestrating all components.
 */
import { useState, useEffect } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import StatCard from './components/StatCard';
import TrendChart from './components/TrendChart';
import HistogramChart from './components/HistogramChart';
import BoxPlotChart from './components/BoxPlotChart';
import ChoroplethMap from './components/ChoroplethMap';
import ConfidenceBand from './components/ConfidenceBand';
import LoadingSpinner from './components/LoadingSpinner';
import useCovidData from './hooks/useCovidData';
import {
  fetchTrends, fetchHistogram, fetchBoxPlot,
  fetchGeoData, fetchSummary, fetchCountries,
  fetchContinents, fetchConfidence,
} from './api/client';

export default function App() {
  /* ── Filter State ──────────────────────────────────────────────────── */
  const [selectedCountry, setSelectedCountry] = useState('USA');
  const [selectedContinent, setSelectedContinent] = useState('Asia');
  const [startDate, setStartDate] = useState('2020-01-01');
  const [endDate, setEndDate] = useState('2024-06-30');
  const [histMetric, setHistMetric] = useState('total_cases_per_million');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  /* ── Data Fetching ─────────────────────────────────────────────────── */
  const {
    data: countries, loading: countriesLoading,
  } = useCovidData(() => fetchCountries(), []);

  const {
    data: continents, loading: continentsLoading,
  } = useCovidData(() => fetchContinents(), []);

  const {
    data: summary, loading: summaryLoading,
  } = useCovidData(() => fetchSummary(), []);

  const {
    data: trendData, loading: trendLoading,
  } = useCovidData(
    () => fetchTrends(selectedCountry, startDate, endDate),
    [selectedCountry, startDate, endDate],
  );

  const {
    data: histData, loading: histLoading,
  } = useCovidData(
    () => fetchHistogram(histMetric, 30),
    [histMetric],
  );

  const {
    data: boxData, loading: boxLoading,
  } = useCovidData(
    () => fetchBoxPlot('total_cases_per_million', 'continent'),
    [],
  );

  const {
    data: geoData, loading: geoLoading,
  } = useCovidData(() => fetchGeoData(), []);

  const {
    data: ciData, loading: ciLoading,
  } = useCovidData(
    () => fetchConfidence(selectedContinent || 'Asia', 'new_cases_per_million', startDate, endDate),
    [selectedContinent, startDate, endDate],
  );

  /* ── Country name for display ──────────────────────────────────────── */
  const countryName = countries?.find((c) => c.iso_code === selectedCountry)?.location || selectedCountry;

  /* ── Render ────────────────────────────────────────────────────────── */
  return (
    <div className="app-layout">
      {/* Mobile hamburger */}
      <button
        className="mobile-toggle"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        aria-label="Toggle sidebar"
      >
        ☰
      </button>

      <Sidebar
        countries={countries || []}
        continents={continents || []}
        selectedCountry={selectedCountry}
        setSelectedCountry={setSelectedCountry}
        selectedContinent={selectedContinent}
        setSelectedContinent={setSelectedContinent}
        startDate={startDate}
        setStartDate={setStartDate}
        endDate={endDate}
        setEndDate={setEndDate}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <Header />

      <main className="main-content">
        {/* KPI Row */}
        <div className="kpi-row">
          <StatCard
            icon="🦠"
            label="Total Cases"
            value={summary?.total_cases}
            variant="cases"
          />
          <StatCard
            icon="💔"
            label="Total Deaths"
            value={summary?.total_deaths}
            variant="deaths"
          />
          <StatCard
            icon="🌍"
            label="Countries Tracked"
            value={summary?.countries_tracked}
            variant="countries"
          />
          <StatCard
            icon="👥"
            label="Global Population"
            value={summary?.total_population}
            variant="population"
          />
        </div>

        {/* Visualization Grid */}
        <div className="dashboard-grid">
          {/* 1. Trend Chart — Full Width */}
          <div className="card card--full" id="trend-chart-card">
            <div className="card__title">
              <span className="card__title-icon" />
              COVID-19 Trend — {countryName}
            </div>
            <TrendChart data={trendData} loading={trendLoading} country={countryName} />
          </div>

          {/* 2. Choropleth Map — Full Width */}
          <div className="card card--full" id="choropleth-card">
            <div className="card__title">
              <span className="card__title-icon" />
              Global Spread — Cases per 100K Population
            </div>
            <ChoroplethMap geoData={geoData} loading={geoLoading} />
          </div>

          {/* 3. Histogram */}
          <div className="card" id="histogram-card">
            <div className="card__title">
              <span className="card__title-icon" />
              Distribution of Rates Across Countries
            </div>
            <HistogramChart
              data={histData}
              loading={histLoading}
              metric={histMetric}
              onMetricChange={setHistMetric}
            />
          </div>

          {/* 4. Box Plot */}
          <div className="card" id="boxplot-card">
            <div className="card__title">
              <span className="card__title-icon" />
              Cases per Million — By Continent
            </div>
            <BoxPlotChart data={boxData} loading={boxLoading} />
          </div>

          {/* 5. Confidence Band — Full Width */}
          <div className="card card--full" id="confidence-card">
            <div className="card__title">
              <span className="card__title-icon" />
              95% Confidence Interval — {selectedContinent || 'All'} (New Cases per Million)
            </div>
            <ConfidenceBand data={ciData} loading={ciLoading} continent={selectedContinent} />
          </div>
        </div>
      </main>
    </div>
  );
}
