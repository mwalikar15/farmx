// app/api/agro/today/[crop]/route.js
// Server-side proxy → Python backend /agronomy/today/:crop
// Usage: GET /api/agro/today/paddy?sowing_date=2025-06-15

export const runtime = 'nodejs';

const AGRO_API_URL = process.env.AGRO_API_URL;

function getFallbackCropData(crop) {
  return {
    crop: crop,
    stage: 'Vegetative',
    days_after_sowing: 45,
    advisories: [
      'Maintain 2-3 cm water level in plot.',
      'Apply nitrogen top-dressing as scheduled for vegetative growth stage.',
      'Inspect crop regularly for stem borer or leaf folder symptoms.'
    ],
    _fallback: true
  };
}

export async function GET(request, { params }) {
  const { crop } = await params;
  const { searchParams } = new URL(request.url);

  if (!AGRO_API_URL) {
    return Response.json(getFallbackCropData(crop));
  }

  const upstream = `${AGRO_API_URL}/agronomy/today/${encodeURIComponent(crop)}?${searchParams.toString()}`;

  try {
    const upstream_res = await fetch(upstream, {
      headers: { 'Accept': 'application/json' },
      signal: request.signal,
    });

    if (!upstream_res.ok) {
      console.warn(`[agro/today proxy] upstream returned ${upstream_res.status}`);
      return Response.json(getFallbackCropData(crop));
    }

    const data = await upstream_res.json();
    return Response.json(data, { status: upstream_res.status });
  } catch (err) {
    console.error('[agro/today proxy] error reaching upstream backend:', err.message);
    return Response.json(getFallbackCropData(crop));
  }
}
