'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import dynamic from 'next/dynamic';
import { withBase } from '../lib/basePath';

const FrostMap      = dynamic(() => import('../components/dashboards/FrostMap'),           { ssr: false });
const AdvisoryPanel = dynamic(() => import('../components/dashboards/FrostAdvisoryPanel'), { ssr: false });
const NDVIPanel     = dynamic(() => import('../components/dashboards/FrostNDVIPanel'),     { ssr: false });

// ─── Layer definitions (mirrors GEE script Map layers 1-4) ───────────────────
const MAP_LAYERS = [
  { key: 'frost_severity', label: '3. Ground Frost Severity', icon: '❄️',  active: true  },
  { key: 'crop_damage',    label: '4. Crop Damage (dNDVI)',   icon: '🌿',  active: true  },
  { key: 'topo_risk',      label: '2. Topo Pooling Risk',     icon: '🏔️', active: false },
  { key: 'anomaly_z',      label: '1. Climate Anomaly Z',     icon: '📊',  active: false },
];

// ─── Today and defaults ───────────────────────────────────────────────────────
function today() { return new Date().toISOString().split('T')[0]; }
function daysAgo(n) {
  const d = new Date(); d.setDate(d.getDate() - n);
  return d.toISOString().split('T')[0];
}

export default function FrostDashboard() {
  // ── Geo data ───────────────────────────────────────────────────────────────
  const [districts, setDistricts] = useState([]);   // from uttar-pradesh-district-blocks.json
  const [selectedDistrict, setSelectedDistrict] = useState(null);  // { district, district_center }

  // ── Controls ───────────────────────────────────────────────────────────────
  const [startDate, setStartDate] = useState(daysAgo(10));
  const [endDate,   setEndDate]   = useState(daysAgo(5));
  const [activeLayer, setActiveLayer] = useState('frost_severity');
  const [customGeojson, setCustomGeojson] = useState(null);

  // ── Analysis results ───────────────────────────────────────────────────────
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isMock, setIsMock] = useState(false);

  // ── Click inspector ────────────────────────────────────────────────────────
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [inspectorPos,  setInspectorPos]  = useState({ lat: null, lon: null });

  // ── Load districts ─────────────────────────────────────────────────────────
  useEffect(() => {
    fetch(withBase('/uttar-pradesh-district-blocks.json'))
      .then(r => r.json())
      .then(data => {
        setDistricts(data);
        // Default to Lucknow
        const lucknow = data.find(d => d.district === 'LUCKNOW') || data[0];
        if (lucknow) setSelectedDistrict(lucknow);
      })
      .catch(err => console.error('Failed to load districts:', err));
  }, []);

  // ── Run Analysis ───────────────────────────────────────────────────────────
  const runAnalysis = useCallback(async () => {
    if (!selectedDistrict && !customGeojson) {
      setError('Please select a district or upload a GeoJSON first');
      return;
    }
    if (!startDate || !endDate) {
      setError('Please select start and end dates');
      return;
    }
    if (new Date(startDate) >= new Date(endDate)) {
      setError('Start date must be before end date');
      return;
    }

    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);

    try {
      const targetFeature = customGeojson
        ? (customGeojson.type === 'FeatureCollection' ? customGeojson.features?.[0] : customGeojson)
        : null;

      const payload = {
        lat:  selectedDistrict ? selectedDistrict.district_center.latitude  : null,
        lon:  selectedDistrict ? selectedDistrict.district_center.longitude : null,
        startDate,
        endDate,
        districtName: selectedDistrict?.district || targetFeature?.properties?.district || targetFeature?.properties?.name || 'Custom AOI',
        geojson: targetFeature || undefined,
        radiusKm: 30,
      };

      const res = await fetch(withBase('/api/frost/analyze'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || `Analysis failed (${res.status})`);
      }

      const data = await res.json();
      setAnalysisResult(data);
      setIsMock(!!data._mock);
    } catch (err) {
      console.error('[frost/analyze]', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [selectedDistrict, startDate, endDate, customGeojson]);

  // ── Custom GeoJSON upload ──────────────────────────────────────────────────
  const fileInputRef = useRef(null);
  const handleFileUpload = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const gj = JSON.parse(ev.target.result);
        if (gj.type !== 'FeatureCollection' && gj.type !== 'Feature' && gj.type !== 'Polygon') {
          setError('Invalid GeoJSON — must be a FeatureCollection, Feature, or Polygon');
          return;
        }
        // Wrap in FeatureCollection if needed
        const fc = gj.type === 'FeatureCollection' ? gj : { type: 'FeatureCollection', features: [
          gj.type === 'Feature' ? gj : { type: 'Feature', geometry: gj, properties: {} }
        ]};
        setCustomGeojson(fc);
        setSelectedDistrict(null); // Clear district selection when custom GeoJSON used
        setError(null);
      } catch {
        setError('Failed to parse GeoJSON file');
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset so same file can be re-uploaded
  }, []);

  // ── Map click handler ──────────────────────────────────────────────────────
  const handleMapClick = useCallback((lat, lon) => {
    setInspectorPos({ lat, lon });
    setInspectorOpen(true);
  }, []);

  // ── Derived values ─────────────────────────────────────────────────────────
  const districtCenter = selectedDistrict ? {
    lat: selectedDistrict.district_center.latitude,
    lon: selectedDistrict.district_center.longitude,
  } : null;

  const stats  = analysisResult?.stats;
  const tiles  = analysisResult?.tiles;
  const config = analysisResult?.config;

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      height: 'calc(100vh - 64px)', overflow: 'hidden',
      fontFamily: "'Inter', system-ui, sans-serif",
      background: '#0a0e17',
    }}>

      {/* ═══ HEADER ══════════════════════════════════════════════════════════ */}
      <header style={{
        padding: '10px 18px',
        background: '#0d1117',
        borderBottom: '1px solid #21262d',
        display: 'flex', alignItems: 'center', gap: 12,
        flexShrink: 0, flexWrap: 'wrap',
        boxShadow: '0 2px 12px rgba(0,0,0,0.4)',
      }}>

        {/* Logo + Title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginRight: 8 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 12, flexShrink: 0,
            background: 'linear-gradient(135deg,#1A237E,#42A5F5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem',
          }}>🌡️</div>
          <div>
            <h1 style={{ margin: 0, fontSize: '0.98rem', fontWeight: 800, color: '#f0f6fc', letterSpacing: '-0.01em' }}>
              Ground Frost Monitor
            </h1>
            <div style={{ fontSize: '0.65rem', color: '#8b949e', marginTop: 1 }}>
              ERA5 · MODIS · Sentinel-2 · Copernicus DEM · GEE
            </div>
          </div>
        </div>

        {/* Divider */}
        <div style={{ width: 1, height: 36, background: '#21262d', flexShrink: 0 }} />

        {/* District Select */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <label style={labelStyle}>📍 District (LGD)</label>
          <select
            value={selectedDistrict?.district || ''}
            onChange={e => {
              const d = districts.find(x => x.district === e.target.value);
              setSelectedDistrict(d || null);
              if (d) setCustomGeojson(null);
            }}
            style={selectStyle}
          >
            <option value="">— Select District —</option>
            {districts.map(d => (
              <option key={d.district} value={d.district}>{d.district}</option>
            ))}
          </select>
        </div>

        {/* Date Range */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <label style={labelStyle}>📅 Frost Window Start</label>
          <input
            type="date" value={startDate}
            max={endDate || today()}
            onChange={e => setStartDate(e.target.value)}
            style={inputStyle}
          />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <label style={labelStyle}>📅 End Date</label>
          <input
            type="date" value={endDate}
            min={startDate} max={today()}
            onChange={e => setEndDate(e.target.value)}
            style={inputStyle}
          />
        </div>

        {/* Layer Toggle */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <label style={labelStyle}>🗺️ Active Layer</label>
          <select
            value={activeLayer}
            onChange={e => setActiveLayer(e.target.value)}
            style={selectStyle}
          >
            {MAP_LAYERS.map(l => (
              <option key={l.key} value={l.key}>{l.icon} {l.label}</option>
            ))}
          </select>
        </div>

        {/* Custom GeoJSON upload */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <label style={labelStyle}>📂 Custom GeoJSON</label>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <button
              onClick={() => fileInputRef.current?.click()}
              style={{
                height: 32, padding: '0 11px', borderRadius: 8,
                background: customGeojson ? 'rgba(255,152,0,0.15)' : '#161b22',
                border: `1.5px solid ${customGeojson ? '#ff9800' : '#30363d'}`,
                color: customGeojson ? '#ff9800' : '#8b949e',
                fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 5,
              }}
            >
              <i className="bi bi-upload" />
              {customGeojson ? 'GeoJSON Loaded' : 'Upload GeoJSON'}
            </button>
            {customGeojson && (
              <button
                onClick={() => setCustomGeojson(null)}
                style={{ ...btnStyle, height: 32, padding: '0 8px', background: '#21262d', border: '1px solid #30363d', color: '#8b949e' }}
              >✕</button>
            )}
            <input ref={fileInputRef} type="file" accept=".geojson,.json" style={{ display: 'none' }} onChange={handleFileUpload} />
          </div>
        </div>

        {/* Run button */}
        <button
          onClick={runAnalysis}
          disabled={isLoading || (!selectedDistrict && !customGeojson)}
          style={{
            height: 40, padding: '0 18px', borderRadius: 10, marginLeft: 'auto',
            background: isLoading ? '#21262d' : 'linear-gradient(135deg,#1A237E,#1565C0)',
            color: isLoading ? '#6b7280' : '#fff',
            border: 'none', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 7,
            boxShadow: isLoading ? 'none' : '0 4px 14px rgba(21,101,192,0.4)',
            transition: 'all 0.2s',
          }}
        >
          {isLoading
            ? <><span className="spinner-border spinner-border-sm" /> Analyzing…</>
            : <><i className="bi bi-play-circle-fill" /> Run Analysis</>
          }
        </button>
      </header>

      {/* Error bar */}
      {error && (
        <div style={{ padding: '8px 18px', background: 'rgba(255,82,82,0.12)', borderBottom: '1px solid rgba(255,82,82,0.25)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: '#ff5252', fontSize: 12 }}>⚠️ {error}</span>
          <button onClick={() => setError(null)} style={{ background: 'none', border: 'none', color: '#8b949e', cursor: 'pointer', fontSize: 16 }}>✕</button>
        </div>
      )}

      {/* Mock data notice */}
      {isMock && (
        <div style={{ padding: '8px 18px', background: 'rgba(255,152,0,0.08)', borderBottom: '1px solid rgba(255,152,0,0.2)', fontSize: 11, color: '#ff9800' }}>
          🔧 <b>Demo Mode:</b> GEE credentials not configured — showing simulated data. Add <code>GEE_SERVICE_ACCOUNT_EMAIL</code>, <code>GEE_PRIVATE_KEY</code>, <code>GEE_PROJECT</code> to <code>.env.local</code> to enable real Earth Engine analysis.
        </div>
      )}

      {/* ═══ BODY ═════════════════════════════════════════════════════════════ */}
      <div style={{
        flex: 1, display: 'grid',
        gridTemplateColumns: '280px 1fr 290px',
        overflow: 'hidden',
        background: '#0a0e17',
        gap: 10, padding: 10,
      }}>

        {/* LEFT: Advisory Panel */}
        <div style={{ overflow: 'hidden', borderRadius: 14 }}>
          <AdvisoryPanel
            stats={stats}
            config={config}
            districtName={analysisResult?.districtName}
            startDate={analysisResult?.startDate}
            endDate={analysisResult?.endDate}
            isLoading={isLoading}
          />
        </div>

        {/* CENTER: Map */}
        <div style={{ position: 'relative', overflow: 'hidden', borderRadius: 14, boxShadow: '0 4px 24px rgba(0,0,0,0.5)' }}>
          {/* Layer toggle pills */}
          <div style={{
            position: 'absolute', top: 10, right: 10, zIndex: 1001,
            display: 'flex', flexDirection: 'column', gap: 5,
          }}>
            {MAP_LAYERS.map(l => (
              <button
                key={l.key}
                onClick={() => setActiveLayer(l.key)}
                style={{
                  padding: '5px 10px', borderRadius: 20, fontSize: 10, fontWeight: 700,
                  background: activeLayer === l.key ? 'rgba(21,101,192,0.9)' : 'rgba(13,17,23,0.85)',
                  border: `1.5px solid ${activeLayer === l.key ? '#42a5f5' : '#30363d'}`,
                  color: activeLayer === l.key ? '#fff' : '#8b949e',
                  cursor: 'pointer', backdropFilter: 'blur(8px)',
                  whiteSpace: 'nowrap', fontFamily: 'Inter,sans-serif',
                  transition: 'all 0.15s',
                }}
              >
                {l.icon} {l.label}
              </button>
            ))}
          </div>

          <FrostMap
            aoi={analysisResult?.aoi}
            districtCenter={districtCenter}
            frostSeverity={stats?.frost_severity}
            tiles={tiles}
            stats={stats}
            config={config}
            activeLayer={activeLayer}
            customGeojson={customGeojson}
            onMapClick={handleMapClick}
            isLoading={isLoading}
          />
        </div>

        {/* RIGHT: NDVI Panel */}
        <div style={{ overflow: 'hidden', borderRadius: 14 }}>
          <NDVIPanel
            stats={stats}
            config={config}
            startDate={startDate}
            endDate={endDate}
            isLoading={isLoading}
          />
        </div>
      </div>

      {/* Stats bar */}
      {stats && (
        <div style={{
          padding: '8px 18px', background: '#0d1117', borderTop: '1px solid #21262d',
          display: 'flex', gap: 20, alignItems: 'center', flexShrink: 0, flexWrap: 'wrap',
          fontFamily: 'Inter,sans-serif',
        }}>
          {[
            { label: 'Min Temp', value: stats.blended_min_temp_C != null ? `${stats.blended_min_temp_C.toFixed(1)}°C` : '—', icon: '🌡️', color: stats.blended_min_temp_C <= 0 ? '#42a5f5' : '#ff9800' },
            { label: 'Frost Severity', value: stats.frost_severity?.toUpperCase() || '—', icon: '❄️', color: '#4A148C' },
            { label: 'Climate Shock', value: stats.climate_shock?.emoji + ' ' + (stats.climate_shock?.level?.replace(/_/g, ' ').toUpperCase() || '—'), icon: '', color: stats.climate_shock?.color },
            { label: 'Pre NDVI', value: stats.pre_ndvi != null ? stats.pre_ndvi.toFixed(3) : '—', icon: '🌿', color: '#00e676' },
            { label: 'Post NDVI', value: stats.post_ndvi != null ? stats.post_ndvi.toFixed(3) : '—', icon: '📉', color: '#ff5252' },
            { label: 'dNDVI Loss', value: stats.d_ndvi != null ? stats.d_ndvi.toFixed(3) : '—', icon: '🌾', color: stats.d_ndvi > 0.1 ? '#ff5252' : '#c9d1d9' },
          ].map(s => (
            <div key={s.label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 9, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{s.label}</div>
              <div style={{ fontSize: 13, fontWeight: 800, color: s.color, lineHeight: 1.2, marginTop: 2 }}>{s.value}</div>
            </div>
          ))}
          <div style={{ marginLeft: 'auto', fontSize: 10, color: '#6b7280' }}>
            {analysisResult?.districtName} · {analysisResult?.startDate} to {analysisResult?.endDate}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const labelStyle = {
  fontSize: '0.62rem', fontWeight: 700, color: '#6b7280',
  textTransform: 'uppercase', letterSpacing: '0.06em',
};
const selectStyle = {
  height: 32, border: '1.5px solid #30363d', borderRadius: 8,
  fontSize: '0.78rem', padding: '0 8px',
  fontFamily: 'Inter,sans-serif', outline: 'none',
  background: '#161b22', color: '#f0f6fc',
  minWidth: 170,
};
const inputStyle = {
  height: 32, border: '1.5px solid #30363d', borderRadius: 8,
  fontSize: '0.78rem', padding: '0 8px',
  fontFamily: 'Inter,sans-serif', outline: 'none',
  background: '#161b22', color: '#f0f6fc',
};
const btnStyle = {
  borderRadius: 8, cursor: 'pointer', fontFamily: 'Inter,sans-serif',
  fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5,
};
