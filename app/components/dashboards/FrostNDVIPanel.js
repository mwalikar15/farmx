'use client';

// ─── Agronomic NDVI Drop Verification Panel ──────────────────────────────────
// Mirrors GEE script Section 5: AGRONOMIC VERIFICATION DASHBOARD

export default function FrostNDVIPanel({ stats, config, startDate, endDate, isLoading }) {
  const cfg = config || {};

  if (isLoading) {
    return (
      <div style={panel}>
        <div style={{ textAlign: 'center', padding: '40px 16px', color: '#8b949e' }}>
          <div style={{ fontSize: 28, marginBottom: 10 }}>🌿</div>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#c9d1d9' }}>Computing NDVI…</div>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div style={panel}>
        <div style={{ padding: '16px' }}>
          <div style={headerText}>Sentinel-2 Agronomic Verification</div>
          <div style={{ color: '#8b949e', fontSize: 11, marginTop: 8, lineHeight: 1.6 }}>
            The NDVI drop (dNDVI) between pre-frost and post-frost Sentinel-2 composites reveals crop damage. Vegetated pixels with NDVI drop &gt; {cfg.dNdviModerate ?? 0.05} are classified as moderately damaged; &gt; {cfg.dNdviSevere ?? 0.15} as severely damaged.
          </div>
          <div style={{ marginTop: 16, padding: '10px 12px', background: 'rgba(0,230,118,0.05)', borderRadius: 10, border: '1px solid rgba(0,230,118,0.15)' }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#00e676', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Optical Windows</div>
            <div style={{ fontSize: 10, color: '#8b949e', lineHeight: 1.7 }}>
              <div>Pre-frost: Start − {Math.abs(cfg.preOpticalOffsetStart ?? 14)} to Start − {Math.abs(cfg.preOpticalOffsetEnd ?? 1)} days</div>
              <div>Post-frost: End + {cfg.postOpticalOffsetStart ?? 7} to End + {cfg.postOpticalOffsetEnd ?? 18} days</div>
              <div>Cloud mask: SCL classes 4,5,6,7 (vegetation/soil/water/snow)</div>
              <div>Crop mask: Pre-NDVI ≥ {cfg.cropMaskNdviMin ?? 0.25}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const preNDVI  = stats.pre_ndvi;
  const postNDVI = stats.post_ndvi;
  const dNDVI    = stats.d_ndvi;

  const hasPre  = preNDVI  != null;
  const hasPost = postNDVI != null;
  const hasDrop = dNDVI    != null;

  if (!hasPre || !hasPost) {
    return (
      <div style={panel}>
        <div style={{ padding: '16px' }}>
          <div style={headerText}>Sentinel-2 Agronomic Verification</div>
          <div style={{ marginTop: 10, padding: '10px 12px', background: 'rgba(255,152,0,0.08)', borderRadius: 10, border: '1px solid rgba(255,152,0,0.25)', fontSize: 11, color: '#ff9800' }}>
            ⚠️ Insufficient cloud-free Sentinel-2 coverage in the pre/post window to compute NDVI drop.
          </div>
        </div>
      </div>
    );
  }

  const pctDrop = preNDVI > 0 ? ((postNDVI - preNDVI) / preNDVI) * 100 : 0;
  const pctDropAbs = Math.abs(pctDrop).toFixed(0);
  const isLoss = pctDrop < 0;

  const damageClass = getDamageClass(dNDVI, cfg);
  const dmg = DAMAGE_CONFIG[damageClass];

  // Pre/post window labels
  const preWinStart = addDaysLabel(startDate, cfg.preOpticalOffsetStart ?? -14);
  const preWinEnd   = addDaysLabel(startDate, cfg.preOpticalOffsetEnd   ?? -1);
  const postWinStart = addDaysLabel(endDate,  cfg.postOpticalOffsetStart ?? 7);
  const postWinEnd   = addDaysLabel(endDate,  cfg.postOpticalOffsetEnd   ?? 18);

  // Bar chart dimensions
  const maxVal = Math.max(preNDVI, postNDVI, 0.01);
  const preH   = (preNDVI  / maxVal) * 100;
  const postH  = (postNDVI / maxVal) * 100;

  return (
    <div style={panel}>
      {/* Header */}
      <div style={{ padding: '14px 16px 0' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
          <div style={headerText}>👁 Sentinel-2 Agronomic Verification</div>
          {isLoss && (
            <span style={{
              background: dmg.bg, color: dmg.color,
              borderRadius: 20, padding: '3px 9px', fontSize: 10, fontWeight: 700, whiteSpace: 'nowrap', flexShrink: 0,
            }}>
              📉 {pctDropAbs}% Drop
            </span>
          )}
        </div>
        <div style={{ fontSize: 10, color: '#8b949e', marginTop: 4 }}>
          dNDVI = Pre − Post NDVI on vegetated pixels (NDVI ≥ {cfg.cropMaskNdviMin ?? 0.25})
        </div>
      </div>

      {/* Bar chart */}
      <div style={{ padding: '14px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, height: 130, marginBottom: 10 }}>
          {/* Pre bar */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#00e676', marginBottom: 4 }}>{preNDVI.toFixed(3)}</div>
            <div style={{
              width: '100%', height: `${preH}%`, minHeight: 8,
              background: 'linear-gradient(to top, #00e676, #69f0ae)',
              borderRadius: '4px 4px 0 0',
              boxShadow: '0 0 12px rgba(0,230,118,0.3)',
            }} />
          </div>
          {/* Post bar */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#ff5252', marginBottom: 4 }}>{postNDVI.toFixed(3)}</div>
            <div style={{
              width: '100%', height: `${postH}%`, minHeight: 8,
              background: 'linear-gradient(to top, #ff5252, #ff8a80)',
              borderRadius: '4px 4px 0 0',
              boxShadow: '0 0 12px rgba(255,82,82,0.3)',
            }} />
          </div>
        </div>
        {/* Bar labels */}
        <div style={{ display: 'flex', gap: 16 }}>
          <div style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ fontSize: 9, fontWeight: 700, color: '#00e676', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Pre-Frost</div>
            <div style={{ fontSize: 8, color: '#8b949e', marginTop: 2 }}>{preWinStart} — {preWinEnd}</div>
          </div>
          <div style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ fontSize: 9, fontWeight: 700, color: '#ff5252', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Post-Frost</div>
            <div style={{ fontSize: 8, color: '#8b949e', marginTop: 2 }}>{postWinStart} — {postWinEnd}</div>
          </div>
        </div>
      </div>

      {/* dNDVI metric */}
      {hasDrop && (
        <div style={{ margin: '0 14px', padding: '10px 12px', background: dmg.bg + '22', border: `1px solid ${dmg.color}44`, borderRadius: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 9, color: '#8b949e', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Canopy Loss (dNDVI)</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: dmg.color, marginTop: 2 }}>{dNDVI.toFixed(3)}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 9, color: '#8b949e', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Damage Class</div>
              <div style={{ fontWeight: 700, fontSize: 12, color: dmg.color, marginTop: 2 }}>{dmg.label}</div>
            </div>
          </div>
        </div>
      )}

      {/* Damage thresholds */}
      <div style={{ padding: '12px 16px' }}>
        <div style={sectionLabel}>Damage Thresholds (Sentinel-2)</div>
        <div style={{ marginTop: 8 }}>
          {[
            { color: '#B71C1C', bg: '#ff5252', label: `Severe crop loss`, desc: `dNDVI > ${cfg.dNdviSevere ?? 0.15}` },
            { color: '#FF9800', bg: '#ff9800', label: `Moderate crop loss`, desc: `dNDVI > ${cfg.dNdviModerate ?? 0.05}` },
            { color: '#00e676', bg: '#00e676', label: `No significant damage`, desc: `dNDVI ≤ ${cfg.dNdviModerate ?? 0.05}` },
          ].map(t => (
            <div key={t.label} style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 5 }}>
              <span style={{ width: 9, height: 9, borderRadius: '50%', background: t.bg, display: 'inline-block', flexShrink: 0 }} />
              <span style={{ fontSize: 10, color: '#c9d1d9' }}>{t.label} <span style={{ color: '#8b949e' }}>({t.desc})</span></span>
            </div>
          ))}
        </div>
      </div>

      {/* Correlation note */}
      <div style={{ margin: '0 14px 14px', padding: '8px 10px', background: '#161b22', borderRadius: 8, fontSize: 10, color: '#8b949e', lineHeight: 1.5 }}>
        Spatial correlation between ground frost mask (≤ {cfg.frostTempLight ?? 0}°C) and post-shock vegetation index drop. Cloud mask applied via Sentinel-2 SCL band.
      </div>
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
const DAMAGE_CONFIG = {
  severe:   { label: 'SEVERE LOSS',   color: '#ff5252', bg: '#B71C1C' },
  moderate: { label: 'MODERATE LOSS', color: '#ff9800', bg: '#E65100' },
  none:     { label: 'MINIMAL',       color: '#00e676', bg: '#1B5E20' },
  no_data:  { label: 'N/A',           color: '#8b949e', bg: '#374151' },
};

function getDamageClass(dNDVI, cfg) {
  if (dNDVI == null) return 'no_data';
  if (dNDVI > (cfg.dNdviSevere ?? 0.15)) return 'severe';
  if (dNDVI > (cfg.dNdviModerate ?? 0.05)) return 'moderate';
  return 'none';
}

function addDaysLabel(dateStr, days) {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    d.setDate(d.getDate() + days);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  } catch { return ''; }
}

const panel = {
  height: '100%', overflowY: 'auto',
  background: '#0d1117', border: '1px solid #30363d',
  borderRadius: 14, fontFamily: "'Inter', system-ui, sans-serif",
  color: '#f0f6fc',
};
const headerText = { fontWeight: 800, fontSize: 13, color: '#f0f6fc' };
const sectionLabel = { fontSize: 9, fontWeight: 700, color: '#8b949e', textTransform: 'uppercase', letterSpacing: '0.07em' };
