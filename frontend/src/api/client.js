/**
 * API Client — Axios wrapper for the FastAPI backend.
 */
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  timeout: 30000,
});

/* ── Endpoints ─────────────────────────────────────────────────────────── */

export async function fetchTrends(country = 'USA', start = null, end = null) {
  const params = { country };
  if (start) params.start = start;
  if (end) params.end = end;
  const { data } = await api.get('/trends', { params });
  return data;
}

export async function fetchHistogram(metric = 'total_cases_per_million', bins = 30) {
  const { data } = await api.get('/distributions/histogram', { params: { metric, bins } });
  return data;
}

export async function fetchBoxPlot(metric = 'total_cases_per_million', groupBy = 'continent') {
  const { data } = await api.get('/distributions/boxplot', { params: { metric, group_by: groupBy } });
  return data;
}

export async function fetchGeoData(date = null) {
  const params = {};
  if (date) params.date = date;
  const { data } = await api.get('/geo', { params });
  return data;
}

export async function fetchSummary() {
  const { data } = await api.get('/geo/summary');
  return data;
}

export async function fetchCountries() {
  const { data } = await api.get('/geo/countries');
  return data;
}

export async function fetchContinents() {
  const { data } = await api.get('/geo/continents');
  return data;
}

export async function fetchConfidence(continent = 'Asia', metric = 'new_cases_per_million', start = null, end = null) {
  const params = { continent, metric };
  if (start) params.start = start;
  if (end) params.end = end;
  const { data } = await api.get('/confidence', { params });
  return data;
}

export default api;
