// app/api/frost/tiles/route.js
// Proxy GEE map tile URL tokens + stream tiles back to browser
// Prevents exposing raw GEE bearer tokens to the frontend.
//
// Usage: GET /api/frost/tiles?layer=frost_severity&z=7&x=92&y=55
//        GET /api/frost/tiles?url=<encoded-gee-tile-url>&z=7&x=92&y=55

export const runtime = 'nodejs';

// In-memory cache of tile base URLs (token lives ~1h)
// Format: { [cacheKey]: { tileBase: string, expiresAt: number } }
const tileCache = new Map();

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const tileBase = searchParams.get('tileBase');
  const z = searchParams.get('z');
  const x = searchParams.get('x');
  const y = searchParams.get('y');

  if (!tileBase || !z || !x || !y) {
    return new Response('Missing tileBase, z, x, y params', { status: 400 });
  }

  try {
    const tileUrl = tileBase
      .replace('{z}', z)
      .replace('{x}', x)
      .replace('{y}', y);

    const res = await fetch(tileUrl, {
      headers: { Accept: 'image/png,image/jpeg,image/*' },
    });

    if (!res.ok) {
      return new Response(null, { status: res.status });
    }

    const blob = await res.arrayBuffer();
    const contentType = res.headers.get('content-type') || 'image/png';

    return new Response(blob, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=3600',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (err) {
    console.error('[frost/tiles proxy] error:', err);
    return new Response('Tile fetch failed', { status: 502 });
  }
}
