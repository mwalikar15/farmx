'use client';

import { useEffect, useRef, useCallback } from 'react';
import 'leaflet/dist/leaflet.css';
import { withBase } from '../../lib/basePath';

// ─── Frost severity colour scale (mirrors GEE severityVis) ──────────────────
const FROST_VIS = {
  severe:   { fill:'#4A148C', border:'#7B1FA2', label:'Severe ≤ −3.5°C',   emoji:'🟣' },
  moderate: { fill:'#0288D1', border:'#01579B', label:'Moderate −1.5 to −3.5°C', emoji:'🔵' },
  light:    { fill:'#B3E5FC', border:'#0288D1', label:'Light / Hoar 0 to −1.5°C', emoji:'🔷' },
  none:     { fill:'#22C55E', border:'#15803D', label:'No Frost (> 0°C)', emoji:'🟢' },
  no_data:  { fill:'#6B7280', border:'#374151', label:'No Data', emoji:'⬜' },
};

const TOPO_VIS = {
  high:   { fill:'#006064', border:'#00838F', label:'High Risk (Deep Basin)' },
  medium: { fill:'#B2EBF2', border:'#006064', label:'Moderate Risk' },
};

// ─── Component ────────────────────────────────────────────────────────────────
export default function FrostMap({
  aoi,              // GeoJSON geometry (Polygon) for the AOI
  districtCenter,   // { lat, lon } fallback center
  frostSeverity,    // 'severe'|'moderate'|'light'|'none'|'no_data'
  tiles,            // { frost_severity, topo_risk, crop_damage, anomaly_z } — GEE tile URL bases
  stats,            // full stats object from API
  config,           // thresholds from API
  activeLayer,      // which layer to show: 'frost_severity'|'topo_risk'|'crop_damage'|'anomaly_z'
  customGeojson,    // optional user-uploaded GeoJSON FeatureCollection
  onMapClick,       // (lat, lon) => void
  isLoading,
}) {
  const containerRef = useRef(null);
  const mapRef       = useRef(null);
  const layersRef    = useRef({});
  const aoiLayerRef  = useRef(null);
  const customLayerRef = useRef(null);
  const pinLayerRef  = useRef(null);
  const readyRef     = useRef(false);

  // ── Init Leaflet ────────────────────────────────────────────────────────────
  useEffect(() => {
    let destroyed = false;
    async function init() {
      const L = (await import('leaflet')).default;
      if (destroyed || !containerRef.current) return;
      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }

      const center = districtCenter || { lat: 26.8467, lon: 80.9462 };
      const map = L.map(containerRef.current, {
        center: [center.lat, center.lon],
        zoom: 9,
        zoomControl: true,
      });
      mapRef.current = map;

      // OSM base tiles
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        subdomains: 'abc',
        maxZoom: 18,
      }).addTo(map);

      // Map click handler for point inspector
      map.on('click', (e) => {
        onMapClick?.(e.latlng.lat, e.latlng.lng);
      });

      layersRef.current = {};
      readyRef.current = true;

      // Draw initial AOI and tiles
      drawAOI(L, map);
      drawActiveTiles(L, map);
    }
    init();
    return () => {
      destroyed = true;
      readyRef.current = false;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []); // eslint-disable-line

  // ── AOI drawing ─────────────────────────────────────────────────────────────
  const drawAOI = useCallback(async (LIn, mapIn) => {
    const L = LIn || (typeof window !== 'undefined' ? (await import('leaflet')).default : null);
    const map = mapIn || mapRef.current;
    if (!L || !map || !readyRef.current) return;

    if (aoiLayerRef.current) { aoiLayerRef.current.remove(); aoiLayerRef.current = null; }

    const severity = frostSeverity || 'no_data';
    const vis = FROST_VIS[severity] || FROST_VIS.no_data;

    if (aoi?.type === 'Polygon' || aoi?.type === 'MultiPolygon') {
      const layer = L.geoJSON(aoi, {
        style: {
          color: vis.border,
          weight: 2.5,
          fillColor: vis.fill,
          fillOpacity: 0.3,
          dashArray: '6 3',
        },
      }).addTo(map);
      aoiLayerRef.current = layer;
      try { map.fitBounds(layer.getBounds(), { padding: [40, 40] }); } catch {}
    } else if (districtCenter) {
      // Fallback: draw a circle
      const circle = L.circle([districtCenter.lat, districtCenter.lon], {
        radius: 25000,
        color: vis.border,
        weight: 2,
        fillColor: vis.fill,
        fillOpacity: 0.25,
        dashArray: '6 3',
      }).addTo(map);
      aoiLayerRef.current = circle;
      map.flyTo([districtCenter.lat, districtCenter.lon], 9, { duration: 0.8 });
    }
  }, [aoi, districtCenter, frostSeverity]);

  // ── GEE Tile layers ─────────────────────────────────────────────────────────
  const drawActiveTiles = useCallback(async (LIn, mapIn) => {
    const L = LIn || (typeof window !== 'undefined' ? (await import('leaflet')).default : null);
    const map = mapIn || mapRef.current;
    if (!L || !map || !readyRef.current) return;

    // Remove existing GEE layers
    Object.values(layersRef.current).forEach(l => { try { map.removeLayer(l); } catch {} });
    layersRef.current = {};

    if (!tiles) return;

    const layerMap = {
      frost_severity: { tileBase: tiles.frost_severity, opacity: 0.75, label: 'Frost Severity' },
      topo_risk:      { tileBase: tiles.topo_risk,      opacity: 0.70, label: 'Topographic Risk' },
      crop_damage:    { tileBase: tiles.crop_damage,    opacity: 0.80, label: 'Crop Damage' },
      anomaly_z:      { tileBase: tiles.anomaly_z,      opacity: 0.70, label: 'Climate Anomaly Z' },
    };

    const active = layerMap[activeLayer];
    if (active?.tileBase) {
      // Proxy tiles through /api/frost/tiles to keep GEE tokens server-side
      const proxyBase = withBase(`/api/frost/tiles?tileBase=${encodeURIComponent(active.tileBase)}&z={z}&x={x}&y={y}`);
      const tileLayer = L.tileLayer(proxyBase, {
        opacity: active.opacity,
        maxZoom: 18,
        attribution: '© Google Earth Engine / ERA5 / MODIS / Sentinel-2',
      });
      tileLayer.addTo(map);
      layersRef.current[activeLayer] = tileLayer;
    }
  }, [tiles, activeLayer]);

  // ── Custom GeoJSON layer ─────────────────────────────────────────────────────
  const drawCustomGeojson = useCallback(async () => {
    const L = (await import('leaflet')).default;
    const map = mapRef.current;
    if (!L || !map || !readyRef.current) return;

    if (customLayerRef.current) { customLayerRef.current.remove(); customLayerRef.current = null; }
    if (!customGeojson) return;

    const layer = L.geoJSON(customGeojson, {
      style: { color: '#F59E0B', weight: 2.5, fillColor: '#FEF3C7', fillOpacity: 0.2 },
      onEachFeature: (feat, lyr) => {
        const name = feat.properties?.district || feat.properties?.name || feat.properties?.NAME_2 || 'Custom AOI';
        lyr.bindPopup(`<b>${name}</b><br/><small>Custom GeoJSON</small>`);
      }
    }).addTo(map);
    customLayerRef.current = layer;
    try { map.fitBounds(layer.getBounds(), { padding: [30, 30] }); } catch {}
  }, [customGeojson]);

  // ── Click pin ────────────────────────────────────────────────────────────────
  const setPinMarker = useCallback(async (lat, lon, stats) => {
    const L = (await import('leaflet')).default;
    const map = mapRef.current;
    if (!L || !map || !readyRef.current) return;

    if (pinLayerRef.current) { pinLayerRef.current.remove(); pinLayerRef.current = null; }

    const severity = frostSeverity || 'no_data';
    const vis = FROST_VIS[severity];

    const pinIcon = L.divIcon({
      className: '',
      html: `<div style="
        width:36px;height:36px;border-radius:50%;
        background:${vis.fill};border:3px solid ${vis.border};
        display:flex;align-items:center;justify-content:center;
        font-size:16px;box-shadow:0 3px 10px rgba(0,0,0,0.3);
      ">📍</div>`,
      iconSize: [36, 36],
      iconAnchor: [18, 36],
      popupAnchor: [0, -40],
    });

    const popup = buildInspectorPopup(lat, lon, stats, config);
    const marker = L.marker([lat, lon], { icon: pinIcon })
      .bindPopup(popup, { maxWidth: 300, className: 'frost-popup' })
      .addTo(map);
    marker.openPopup();
    pinLayerRef.current = marker;
  }, [frostSeverity, stats, config]);

  // Re-draw when props change
  useEffect(() => { if (readyRef.current) drawAOI(); },    [drawAOI]);
  useEffect(() => { if (readyRef.current) drawActiveTiles(); }, [drawActiveTiles]);
  useEffect(() => { if (readyRef.current) drawCustomGeojson(); }, [drawCustomGeojson]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 14, overflow: 'hidden' }}>

      {/* Loading overlay */}
      {isLoading && (
        <div style={{
          position: 'absolute', inset: 0, zIndex: 2000,
          background: 'rgba(13,17,23,0.7)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', flexDirection: 'column',
          gap: 12, borderRadius: 14,
        }}>
          <div style={{ fontSize: 32 }}>🛰️</div>
          <div style={{ color: '#fff', fontFamily: 'Inter,sans-serif', fontSize: 14, fontWeight: 600 }}>
            Querying Earth Engine…
          </div>
          <div style={{ color: '#8b949e', fontFamily: 'Inter,sans-serif', fontSize: 11 }}>
            ERA5 · MODIS · Sentinel-2
          </div>
        </div>
      )}

      {/* Map badge */}
      <div style={{
        position: 'absolute', top: 10, left: 10, zIndex: 1000,
        background: 'rgba(13,17,23,0.92)', borderRadius: 10,
        padding: '8px 13px', border: '1px solid #30363d',
        backdropFilter: 'blur(8px)',
        fontFamily: 'Inter,sans-serif', color: '#f0f6fc',
        boxShadow: '0 3px 12px rgba(0,0,0,0.3)',
        display: 'flex', alignItems: 'center', gap: 8,
      }}>
        <span style={{ fontSize: 18 }}>🌡️</span>
        <div>
          <div style={{ fontWeight: 700, fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#42a5f5' }}>
            Ground Frost Monitor
          </div>
          <div style={{ fontSize: 9, color: '#8b949e', marginTop: 2 }}>Click map for point inspector</div>
        </div>
      </div>

      {/* Legend */}
      <div style={{
        position: 'absolute', bottom: 20, left: 10, zIndex: 1000,
        background: 'rgba(13,17,23,0.93)', borderRadius: 11,
        padding: '10px 13px', border: '1px solid #30363d',
        fontFamily: 'Inter,sans-serif', boxShadow: '0 3px 12px rgba(0,0,0,0.3)',
        minWidth: 200,
      }}>
        <div style={{ fontSize: 9, fontWeight: 700, color: '#8b949e', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>
          {getLegendTitle(activeLayer)}
        </div>
        {getLegendItems(activeLayer, config).map((item, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 5 }}>
            <span style={{
              width: 11, height: 11, borderRadius: '50%',
              background: item.color, border: `1.5px solid ${item.border || item.color}`,
              display: 'inline-block', flexShrink: 0,
            }} />
            <span style={{ color: '#c9d1d9', fontSize: 10, fontWeight: 500 }}>{item.label}</span>
          </div>
        ))}
      </div>

      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />

      <style>{`
        .frost-popup .leaflet-popup-content-wrapper {
          background: #0d1117 !important;
          border: 1px solid #30363d !important;
          border-radius: 12px !important;
          box-shadow: 0 8px 30px rgba(0,0,0,0.4) !important;
          color: #f0f6fc;
          padding: 0 !important;
          overflow: hidden;
        }
        .frost-popup .leaflet-popup-content { margin: 12px !important; }
        .frost-popup .leaflet-popup-tip { background: #0d1117 !important; }
        .frost-popup .leaflet-popup-close-button { color: #8b949e !important; top: 8px !important; right: 8px !important; }
      `}</style>
    </div>
  );
}

// ─── Inspector popup HTML ──────────────────────────────────────────────────────
function buildInspectorPopup(lat, lon, stats, config) {
  if (!stats) {
    return `<div style="font-family:Inter,sans-serif;padding:4px;color:#f0f6fc;background:#0d1117">
      <div style="font-weight:700;margin-bottom:4px">📍 ${lat.toFixed(4)}, ${lon.toFixed(4)}</div>
      <div style="color:#8b949e;font-size:11px">Run analysis to see frost metrics</div>
    </div>`;
  }

  const minTemp = stats.blended_min_temp_C;
  const zScore  = stats.avg_z_score ?? null;
  const preNDVI = stats.pre_ndvi;
  const postNDVI = stats.post_ndvi;
  const dNDVI   = stats.d_ndvi;
  const frostDays = stats.frost_days ?? '—';

  const tempColor = minTemp <= (config?.frostTempLight ?? 0) ? '#42a5f5' : '#ff9800';
  const zColor    = zScore !== null && zScore <= (config?.zSevere ?? -2) ? '#ff5252' : '#c9d1d9';
  const dColor    = dNDVI > 0.1 ? '#ff5252' : '#c9d1d9';

  return `
    <div style="font-family:Inter,sans-serif;color:#f0f6fc;background:#0d1117;min-width:240px">
      <div style="font-weight:700;font-size:13px;margin-bottom:2px">🔬 Resilience Inspector</div>
      <div style="color:#8b949e;font-size:10px;margin-bottom:8px">${lat.toFixed(4)}°N, ${lon.toFixed(4)}°E</div>
      <div style="border-top:1px solid #21262d;padding-top:8px">
        <div style="margin-bottom:4px;font-size:12px">
          🌡️ <b style="color:${tempColor}">${minTemp !== null ? minTemp.toFixed(2) + ' °C' : 'N/A'}</b>
          <span style="color:#8b949e;font-size:10px"> min temp</span>
        </div>
        ${zScore !== null ? `<div style="font-size:11px;color:${zColor};margin-bottom:4px">📊 Z-Score: ${zScore.toFixed(2)} (ERA5-consistent)</div>` : ''}
        <div style="font-size:11px;color:#c9d1d9;margin-bottom:4px">❄️ Frost Days: ${frostDays}</div>
        ${preNDVI !== null ? `
        <div style="border-top:1px solid #21262d;margin-top:8px;padding-top:8px;font-size:11px">
          🌿 Pre-NDVI: <b>${preNDVI.toFixed(3)}</b> → Post: <b>${postNDVI?.toFixed(3) ?? 'N/A'}</b>
          <div style="color:${dColor};font-weight:700">📉 dNDVI Loss: ${dNDVI?.toFixed(3) ?? '—'}</div>
        </div>` : ''}
      </div>
    </div>`;
}

// ─── Legend helpers ───────────────────────────────────────────────────────────
function getLegendTitle(activeLayer) {
  const titles = {
    frost_severity: 'Ground Frost Severity (Blended MODIS+ERA5)',
    topo_risk:      'Topographic Cold-Air Pooling Risk',
    crop_damage:    'Sentinel-2 Crop Damage (dNDVI)',
    anomaly_z:      'Climate Anomaly Z-Score (ERA5)',
  };
  return titles[activeLayer] || 'Map Legend';
}

function getLegendItems(activeLayer, config) {
  const c = config || {};
  const fl = c.frostTempLight ?? 0, fm = c.frostTempModerate ?? -1.5, fs = c.frostTempSevere ?? -3.5;
  const zm = c.zModerate ?? -1, zs = c.zSevere ?? -2;
  const dm = 0.05, ds = 0.15;

  if (activeLayer === 'frost_severity') return [
    { color: '#4A148C', border: '#7B1FA2', label: `Severe ≤ ${fs}°C` },
    { color: '#0288D1', border: '#01579B', label: `Moderate ${fs} to ${fm}°C` },
    { color: '#B3E5FC', border: '#0288D1', label: `Light ${fm} to ${fl}°C` },
    { color: '#FFFFFF', border: '#ccc',    label: 'No Frost' },
  ];
  if (activeLayer === 'topo_risk') return [
    { color: '#006064', border: '#00838F', label: 'High Risk (Deep Basin, Steep)' },
    { color: '#B2EBF2', border: '#006064', label: 'Moderate Risk' },
  ];
  if (activeLayer === 'crop_damage') return [
    { color: '#B71C1C', border: '#7F0000', label: `Severe Loss (dNDVI > ${ds})` },
    { color: '#FF9800', border: '#E65100', label: `Moderate Loss (dNDVI > ${dm})` },
  ];
  if (activeLayer === 'anomaly_z') return [
    { color: '#1A237E', border: '#283593', label: `Extreme Anomaly (Z < ${zs})` },
    { color: '#42A5F5', border: '#1565C0', label: `Moderate Anomaly (Z < ${zm})` },
    { color: '#E0F7FA', border: '#B2EBF2', label: 'Near Normal' },
    { color: '#FFFFFF', border: '#ccc',    label: 'Above Average' },
  ];
  return [
    { color: '#4A148C', label: 'Severe Frost' },
    { color: '#0288D1', label: 'Moderate Frost' },
    { color: '#B3E5FC', label: 'Light Frost' },
    { color: '#22C55E', label: 'No Frost' },
  ];
}
