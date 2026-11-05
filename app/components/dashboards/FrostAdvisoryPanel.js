'use client';

// ─── Predictive Climate Shock Advisory Panel ─────────────────────────────────
// Mirrors GEE script Section 4: UI: PREDICTIVE CLIMATE SHOCK ADVISORY

const SHOCK_CONFIG = {
  extreme:          { title: '🚨 EXTREME CLIMATE SHOCK',  color: '#ff5252', bg: 'rgba(255,82,82,0.1)',   border: '#ff5252' },
  moderate_shock:   { title: '⚠️ MODERATE CLIMATE SHOCK', color: '#ff9800', bg: 'rgba(255,152,0,0.1)',   border: '#ff9800' },
  standard_frost:   { title: '❄️ STANDARD FROST',         color: '#42a5f5', bg: 'rgba(66,165,245,0.1)', border: '#42a5f5' },
  normal:           { title: '✅ NORMAL CONDITIONS',       color: '#00e676', bg: 'rgba(0,230,118,0.1)',  border: '#00e676' },
  insufficient_data:{ title: '❓ INSUFFICIENT DATA',      color: '#8b949e', bg: 'rgba(139,148,158,0.1)',border: '#8b949e' },
};

const FROST_SEVERITY_LABELS = {
  severe:   { label: 'SEVERE', color: '#4A148C', bg: '#EDE7F6' },
  moderate: { label: 'MODERATE', color: '#0288D1', bg: '#E1F5FE' },
  light:    { label: 'LIGHT / HOAR', color: '#01579B', bg: '#E1F5FE' },
  none:     { label: 'NO FROST', color: '#2E7D32', bg: '#E8F5E9' },
  no_data:  { label: 'NO DATA', color: '#6B7280', bg: '#F3F4F6' },
};

export default function FrostAdvisoryPanel({ stats, config, districtName, startDate, endDate, isLoading }) {
  if (isLoading) {
    return (
      <div style={panel}>
        <div style={{ textAlign: 'center', padding: '40px 20px', color: '#8b949e' }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>🛰️</div>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#c9d1d9' }}>Querying Earth Engine…</div>
          <div style={{ fontSize: 11, marginTop: 6 }}>ERA5 · MODIS · Sentinel-2</div>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div style={panel}>
        <div style={{ padding: '16px' }}>
          <div style={headerText}>Predictive Climate Resilience</div>
          <div style={{ color: '#8b949e', fontSize: 12, marginTop: 8 }}>
            Select a district and date range, then click <b style={{ color: '#42a5f5' }}>Run Analysis</b> to compute frost resilience using Google Earth Engine (ERA5 + MODIS + Sentinel-2).
          </div>
          <div style={{ marginTop: 16, padding: '10px 12px', background: 'rgba(66,165,245,0.08)', borderRadius: 10, border: '1px solid rgba(66,165,245,0.2)' }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#42a5f5', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Data Sources</div>
            {[
              ['🛰️', 'ERA5-Land Hourly', 'Historical climatology & min temp'],
              ['🌑', 'MODIS MOD11A1/MYD11A1', 'Nightly LST (Terra + Aqua)'],
              ['🟩', 'Sentinel-2 SR', 'Pre/post NDVI crop damage'],
              ['🏔️', 'Copernicus DEM GLO-30', 'Topographic pooling risk'],
            ].map(([icon, name, desc]) => (
              <div key={name} style={{ display: 'flex', gap: 8, marginBottom: 6, alignItems: 'flex-start' }}>
                <span style={{ fontSize: 13, flexShrink: 0 }}>{icon}</span>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#c9d1d9' }}>{name}</div>
                  <div style={{ fontSize: 10, color: '#8b949e' }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const shockLevel  = stats.climate_shock?.level || 'insufficient_data';
  const shockCfg    = SHOCK_CONFIG[shockLevel] || SHOCK_CONFIG.insufficient_data;
  const frostSev    = stats.frost_severity || 'no_data';
  const sevCfg      = FROST_SEVERITY_LABELS[frostSev];
  const cfg         = config || {};

  const minTemp     = stats.blended_min_temp_C;
  const era5Min     = stats.era5_min_temp_C;
  const modisMin    = stats.modis_min_lst_C;
  const zScore      = stats.avg_z_score;
  const frostDays   = stats.frost_days;
  const frostHa     = stats.frost_area_ha;
  const totalHa     = stats.total_area_ha;
  const frostPct    = (frostHa && totalHa) ? ((frostHa / totalHa) * 100).toFixed(1) : null;

  const shockDescriptions = {
    extreme: `Temperatures are severely anomalous vs the ${cfg.histYearsBack || 10}-year ERA5 baseline. Prioritize topographic risk mapping for future planting.`,
    moderate_shock: `Temperatures are below the ${cfg.histYearsBack || 10}-year average. Cold-air pooling basins are at elevated risk.`,
    standard_frost: `Active frost detected, but intensity aligns with expected ${cfg.histYearsBack || 10}-year winter climatology.`,
    normal: `Temperatures are within the ${cfg.histYearsBack || 10}-year historical baseline.`,
    insufficient_data: 'No valid thermal observations for this AOI and date window. Check date range and sensor availability.',
  };

  return (
    <div style={panel}>
      {/* Header */}
      <div style={{ padding: '14px 16px 0' }}>
        <div style={headerText}>Predictive Climate Resilience</div>
        {districtName && (
          <div style={{ fontSize: 11, color: '#8b949e', marginTop: 2 }}>
            📍 {districtName} · {startDate} → {endDate}
          </div>
        )}
      </div>

      {/* Shock status card */}
      <div style={{ margin: '12px 14px 0', padding: '10px 12px', borderRadius: 10, background: shockCfg.bg, border: `1px solid ${shockCfg.border}` }}>
        <div style={{ fontWeight: 800, fontSize: 13, color: shockCfg.color, marginBottom: 4 }}>{shockCfg.title}</div>
        <div style={{ fontSize: 11, color: '#c9d1d9', lineHeight: 1.4 }}>{shockDescriptions[shockLevel]}</div>
      </div>

      {/* Frost severity badge */}
      <div style={{ margin: '10px 14px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 11, color: '#8b949e' }}>Frost Class:</span>
        <span style={{
          background: sevCfg?.bg, color: sevCfg?.color,
          borderRadius: 20, padding: '2px 10px', fontSize: 10, fontWeight: 700,
        }}>{sevCfg?.label || 'N/A'}</span>
      </div>

      {/* Metrics */}
      <div style={{ padding: '12px 14px 0' }}>
        <div style={sectionLabel}>📊 Resilience Metrics</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 8 }}>
          {[
            { label: 'Blended Min Temp', value: minTemp != null ? `${minTemp.toFixed(1)} °C` : '—', color: minTemp <= 0 ? '#42a5f5' : '#ff9800' },
            { label: 'ERA5 Min Temp', value: era5Min != null ? `${era5Min.toFixed(1)} °C` : '—', color: '#c9d1d9' },
            { label: 'MODIS Night LST', value: modisMin != null ? `${modisMin.toFixed(1)} °C` : '—', color: '#c9d1d9' },
            { label: 'Z-Score (ERA5)', value: zScore != null ? zScore.toFixed(2) : '—', color: zScore != null && zScore <= (cfg.zSevere ?? -2) ? '#ff5252' : '#c9d1d9' },
          ].map(m => (
            <div key={m.label} style={metricCard}>
              <div style={{ fontSize: 9, color: '#6b7280', marginBottom: 2, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{m.label}</div>
              <div style={{ fontSize: 16, fontWeight: 800, color: m.color, lineHeight: 1 }}>{m.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Frost coverage */}
      {(frostDays != null || frostHa != null) && (
        <div style={{ padding: '12px 14px 0' }}>
          <div style={sectionLabel}>❄️ Frost Impact</div>
          <div style={{ marginTop: 8 }}>
            {frostDays != null && (
              <MetricRow label="Frost Days in Window" value={`${frostDays} days`} />
            )}
            {frostHa != null && (
              <MetricRow label="Frost-Affected Area" value={`${Math.round(frostHa).toLocaleString()} Ha`} />
            )}
            {frostPct && (
              <div style={{ marginTop: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#8b949e', marginBottom: 4 }}>
                  <span>Frost Coverage</span><span>{frostPct}% of AOI</span>
                </div>
                <div style={{ height: 6, background: '#21262d', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${Math.min(parseFloat(frostPct), 100)}%`, background: '#0288D1', borderRadius: 3 }} />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Thresholds reference */}
      <div style={{ padding: '12px 14px 14px' }}>
        <div style={sectionLabel}>⚙️ Thresholds (GEE Config)</div>
        <div style={{ marginTop: 6, fontSize: 10, color: '#8b949e', lineHeight: 1.7 }}>
          <div>Light frost: ≤ {cfg.frostTempLight ?? 0}°C</div>
          <div>Moderate: ≤ {cfg.frostTempModerate ?? -1.5}°C</div>
          <div>Severe: ≤ {cfg.frostTempSevere ?? -3.5}°C</div>
          <div>Z-score moderate: &lt; {cfg.zModerate ?? -1.0}</div>
          <div>Z-score severe: &lt; {cfg.zSevere ?? -2.0}</div>
          <div>Baseline: {cfg.histYearsBack ?? 10}-year ERA5</div>
        </div>
      </div>
    </div>
  );
}

// Sub-components
function MetricRow({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0', borderBottom: '1px solid #21262d', fontSize: 11 }}>
      <span style={{ color: '#8b949e' }}>{label}</span>
      <span style={{ fontWeight: 700, color: '#c9d1d9' }}>{value}</span>
    </div>
  );
}

// Styles
const panel = {
  height: '100%', overflowY: 'auto',
  background: '#0d1117', border: '1px solid #30363d',
  borderRadius: 14, fontFamily: "'Inter', system-ui, sans-serif",
  color: '#f0f6fc',
};
const headerText = { fontWeight: 800, fontSize: 14, color: '#f0f6fc' };
const sectionLabel = { fontSize: 9, fontWeight: 700, color: '#8b949e', textTransform: 'uppercase', letterSpacing: '0.07em' };
const metricCard = {
  background: '#161b22', border: '1px solid #21262d',
  borderRadius: 9, padding: '9px 10px',
};
