/**
 * ChoroplethMap — D3.js world map colored by cases per 100K population.
 */
import { useRef, useEffect, useState, useMemo } from 'react';
import * as d3 from 'd3';
import * as topojson from 'topojson-client';
import LoadingSpinner from './LoadingSpinner';
import { isoNumericToAlpha3, formatNumber } from '../utils/formatters';

export default function ChoroplethMap({ geoData, loading }) {
  const svgRef = useRef(null);
  const wrapperRef = useRef(null);
  const [tooltip, setTooltip] = useState({ show: false, x: 0, y: 0, name: '', value: '' });
  const [topoData, setTopoData] = useState(null);

  // Load TopoJSON once
  useEffect(() => {
    fetch('/world-110m.json')
      .then((r) => r.json())
      .then((data) => setTopoData(data))
      .catch((err) => console.error('Failed to load TopoJSON:', err));
  }, []);

  // Build a lookup: iso_alpha3 → data row
  const dataMap = useMemo(() => {
    if (!geoData) return {};
    const map = {};
    geoData.forEach((row) => {
      map[row.iso_code] = row;
    });
    return map;
  }, [geoData]);

  // Render map
  useEffect(() => {
    if (!topoData || !svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const wrapper = wrapperRef.current;
    const width = wrapper.clientWidth;
    const height = 420;

    svg.attr('viewBox', `0 0 ${width} ${height}`);

    const projection = d3.geoNaturalEarth1()
      .scale(width / 6.5)
      .translate([width / 2, height / 2]);

    const path = d3.geoPath().projection(projection);

    const countries = topojson.feature(topoData, topoData.objects.countries);

    // Color scale
    const values = Object.values(dataMap)
      .map((d) => d.total_cases_per_100k)
      .filter((v) => v > 0);
    const maxVal = d3.quantile(values.sort(d3.ascending), 0.95) || 10000;

    const colorScale = d3.scaleSequential()
      .domain([0, maxVal])
      .interpolator(d3.interpolateYlOrRd);

    // Draw countries
    svg.append('g')
      .selectAll('path')
      .data(countries.features)
      .join('path')
      .attr('d', path)
      .attr('fill', (d) => {
        const alpha3 = isoNumericToAlpha3[d.id];
        const row = alpha3 ? dataMap[alpha3] : null;
        if (!row || !row.total_cases_per_100k) return 'rgba(255,255,255,0.03)';
        return colorScale(row.total_cases_per_100k);
      })
      .attr('stroke', 'rgba(255,255,255,0.08)')
      .attr('stroke-width', 0.5)
      .style('cursor', 'pointer')
      .style('transition', 'fill-opacity 0.2s')
      .on('mouseenter', function (event, d) {
        d3.select(this).attr('stroke', '#00d4ff').attr('stroke-width', 1.5);
        const alpha3 = isoNumericToAlpha3[d.id];
        const row = alpha3 ? dataMap[alpha3] : null;
        const rect = wrapper.getBoundingClientRect();
        setTooltip({
          show: true,
          x: event.clientX - rect.left + 12,
          y: event.clientY - rect.top - 10,
          name: row?.location || d.properties.name || 'Unknown',
          value: row ? formatNumber(Math.round(row.total_cases_per_100k)) + ' / 100K' : 'No data',
        });
      })
      .on('mousemove', function (event) {
        const rect = wrapper.getBoundingClientRect();
        setTooltip((prev) => ({
          ...prev,
          x: event.clientX - rect.left + 12,
          y: event.clientY - rect.top - 10,
        }));
      })
      .on('mouseleave', function () {
        d3.select(this).attr('stroke', 'rgba(255,255,255,0.08)').attr('stroke-width', 0.5);
        setTooltip((prev) => ({ ...prev, show: false }));
      });

    // Country borders
    svg.append('path')
      .datum(topojson.mesh(topoData, topoData.objects.countries, (a, b) => a !== b))
      .attr('d', path)
      .attr('fill', 'none')
      .attr('stroke', 'rgba(255,255,255,0.06)')
      .attr('stroke-width', 0.3);

  }, [topoData, dataMap]);

  if (loading || !topoData) return <LoadingSpinner message="Loading world map…" />;

  return (
    <div className="map-wrapper" ref={wrapperRef}>
      <svg ref={svgRef} style={{ width: '100%', height: 420 }} />
      {tooltip.show && (
        <div
          className="map-tooltip"
          style={{ left: tooltip.x, top: tooltip.y }}
        >
          <div className="map-tooltip__name">{tooltip.name}</div>
          <div className="map-tooltip__value">{tooltip.value}</div>
        </div>
      )}
      <div className="map-legend">
        <span>0</span>
        <div className="map-legend__bar" />
        <span>High</span>
        <span style={{ marginLeft: 8, color: '#4a5280' }}>(Cases per 100K people)</span>
      </div>
    </div>
  );
}
