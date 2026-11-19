// app/api/agro/alerts/route.js
// Server-side proxy → Python backend /api/v1/alerts
// Fixes CORS: browser calls /api/agro/alerts (same origin),
// Next.js server forwards to AGRO_API_URL server-to-server.

export const runtime = 'nodejs';

const AGRO_API_URL = process.env.AGRO_API_URL;
let lastUpstreamFailure = 0;
const RETRY_INTERVAL_MS = 30000; // 30s circuit-breaker backoff if upstream is down

function getFallbackAlerts(searchParams) {
  const lat = parseFloat(searchParams.get('lat') || '26.85');
  const lon = parseFloat(searchParams.get('lon') || '80.95');
  const crop = searchParams.get('crops') || 'Paddy';

  return {
    alerts: [
      {
        rank: 1,
        problem_name: `${crop} Blast / Leaf Spot Risk`,
        scientific_name: 'Magnaporthe oryzae',
        problem_type: 'Disease',
        weather_triggered_level: 'YELLOW WATCH',
        original_alert_level: 'YELLOW WATCH',
        recommendations: 'Monitor relative humidity and apply preventive bio-fungicide if leaf spots exceed 5% canopy cover.'
      }
    ],
    weather: {
      temp_current_C: 28.5,
      rh_morning_pct: 78,
      rainfall_3day_mm: 8.4,
      wind_speed_kmh: 10.2,
      condition: 'Partly Cloudy',
      forecast_3day: [
        { dt: new Date().toISOString().split('T')[0], rain_3h_mm: 0 }
      ],
      soil: {
        moisture_status: 'Optimal (68%)',
        soil_disease_risk: 'Low Risk'
      }
    },
    geo: {
      latitude: lat,
      longitude: lon,
      state: 'Uttar Pradesh'
    },
    summary: {
      total_alerts: 1,
      red_alerts: 0,
      yellow_alerts: 1
    },
    _fallback: true
  };
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);

  if (!AGRO_API_URL || (Date.now() - lastUpstreamFailure < RETRY_INTERVAL_MS)) {
    return Response.json(getFallbackAlerts(searchParams));
  }

  const upstream = `${AGRO_API_URL}/api/v1/alerts?${searchParams.toString()}`;

  try {
    const timeoutSignal = AbortSignal.timeout(2000);
    const combinedSignal = request.signal
      ? AbortSignal.any([request.signal, timeoutSignal])
      : timeoutSignal;

    const upstream_res = await fetch(upstream, {
      headers: { 'Accept': 'application/json' },
      signal: combinedSignal,
    });

    if (!upstream_res.ok) {
      console.warn(`[agro/alerts proxy] upstream returned ${upstream_res.status}`);
      return Response.json(getFallbackAlerts(searchParams));
    }

    const data = await upstream_res.json();
    return Response.json(data, { status: upstream_res.status });
  } catch (err) {
    lastUpstreamFailure = Date.now();
    console.warn('[agro/alerts proxy] Upstream backend offline, serving fallback alerts:', err.message);
    return Response.json(getFallbackAlerts(searchParams));
  }
}
