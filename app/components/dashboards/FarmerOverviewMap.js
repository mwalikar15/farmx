'use client';

import { useEffect, useRef, useState } from 'react';
import { withBase } from '../../lib/basePath';

function loadCSS(href) {
  if (typeof document === 'undefined') return;
  if (document.querySelector(`link[href="${href}"]`)) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  document.head.appendChild(link);
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (typeof document === 'undefined') { reject(); return; }
    if (document.querySelector(`script[src="${src}"]`)) { resolve(); return; }
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

function getNdviColor(value) {
  if (value === 'N/A' || value === null) return '#6b7280'; // gray-500
  const v = parseFloat(value);
  if (v > 0.6) return '#1a9641';
  if (v >= 0.3) return '#a6d96a';
  if (v >= 0.1) return '#fdae61';
  return '#d7191c';
}

export default function FarmerOverviewMap({ farms, farmer }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let destroyed = false;

    async function initMap() {
      try {
        loadCSS('https://unpkg.com/leaflet@1.9.4/dist/leaflet.css');
        await loadScript('https://unpkg.com/leaflet@1.9.4/dist/leaflet.js');

        // Wait for Leaflet to fully load if the script was just added by another component
        while (!window.L) {
          await new Promise(r => setTimeout(r, 100));
        }

        if (destroyed || !mapContainerRef.current) return;

        const L = window.L;
        const map = L.map(mapContainerRef.current).setView([20.5937, 78.9629], 5);
        mapInstanceRef.current = map;

        L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
            attribution: '&copy; Carto'
        }).addTo(map);

        // Load NDVI tile overlay
        try {
            const res = await fetch(withBase('/api/ndvi-tile-url'));
            const data = await res.json();
            if (!destroyed && data.status === 'Success') {
                L.tileLayer(data.tile_url, {
                    opacity: 0.85,
                    maxZoom: 18
                }).addTo(map);
            }
        } catch (err) {
            console.error("Failed to load raster overlay:", err);
        }

        if (destroyed) return;

        const bounds = L.latLngBounds();
        let hasBounds = false;

        for (const farm of farms) {
            if (farm.boundary_geojson) {
                const boundary = JSON.parse(farm.boundary_geojson);
                let lat = 0;
                let lon = 0;
                
                // Calculate centroid
                if (boundary.type === 'Polygon') {
                    const coords = boundary.coordinates[0];
                    lat = coords.reduce((s, c) => s + c[1], 0) / coords.length;
                    lon = coords.reduce((s, c) => s + c[0], 0) / coords.length;
                } else if (boundary.type === 'MultiPolygon') {
                    const coords = boundary.coordinates[0][0];
                    lat = coords.reduce((s, c) => s + c[1], 0) / coords.length;
                    lon = coords.reduce((s, c) => s + c[0], 0) / coords.length;
                }
                
                // Fetch NDVI
                let ndviValue = 'N/A';
                try {
                    const response = await fetch(withBase('/api/farmer-ndvi'), {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            id: farm.id,
                            name: farm.name || farmer.name,
                            lat,
                            lon,
                            boundary
                        })
                    });
                    const res = await response.json();
                    if (res && res.status === 'Success') {
                        ndviValue = res.farmer_ndvi.ndvi !== null ? res.farmer_ndvi.ndvi : 'N/A';
                    }
                } catch (e) {
                    console.error("Failed to fetch NDVI for farm", farm.id, e);
                }

                if (destroyed) return;

                const color = getNdviColor(ndviValue);
                const geoJsonLayer = L.geoJSON(boundary, {
                    style: { color: '#2563eb', weight: 2, fillColor: '#3b82f6', fillOpacity: 0.4 }
                }).addTo(map);
                
                bounds.extend(geoJsonLayer.getBounds());
                hasBounds = true;

                const marker = L.marker([lat, lon]).addTo(map);
                marker.bindPopup(`
                    <div style="text-align: center; padding: 8px;">
                        <strong style="font-size: 1.1rem; display: block; margin-bottom: 4px;">${farm.name || farmer.name}</strong>
                        <span style="font-size: 0.85rem; color: #6c757d;">Location: ${lat.toFixed(4)}, ${lon.toFixed(4)}</span><br/>
                        <hr style="margin: 8px 0; border: none; border-top: 1px solid #dee2e6;" />
                        <span style="font-size: 0.85rem; color: #6c757d;">Mean NDVI</span><br/>
                        <span style="font-size: 1.5rem; font-weight: bold; color: ${color};">${ndviValue}</span>
                    </div>
                `);
            }
        }

        if (hasBounds) {
            map.fitBounds(bounds, { padding: [40, 40] });
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Map init failed:', err);
        setLoading(false);
      }
    }
    
    initMap();

    return () => {
      destroyed = true;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [farms, farmer]);

  return (
    <div className="card shadow-sm h-100" style={{ borderRadius: '16px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div style={{ position: 'relative', flex: 1, minHeight: '500px', width: '100%' }}>
        {loading && (
          <div style={{
            position: 'absolute', inset: 0, zIndex: 10,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(255,255,255,0.8)'
          }}>
            <div className="spinner-border text-success" />
          </div>
        )}
        <div ref={mapContainerRef} style={{ width: '100%', height: '100%' }} />
      </div>
      <div className="card-footer bg-white py-3">
         <div className="d-flex flex-wrap gap-4 justify-content-center" style={{ fontSize: '0.85rem', color: '#495057' }}>
            <div className="d-flex align-items-center"><span style={{ width: 16, height: 16, borderRadius: 2, background: '#1a9641', marginRight: 8, border: '1px solid #dee2e6' }}></span> Dense Vegetation (&gt; 0.6)</div>
            <div className="d-flex align-items-center"><span style={{ width: 16, height: 16, borderRadius: 2, background: '#a6d96a', marginRight: 8, border: '1px solid #dee2e6' }}></span> Moderate Crops (0.3 – 0.6)</div>
            <div className="d-flex align-items-center"><span style={{ width: 16, height: 16, borderRadius: 2, background: '#fdae61', marginRight: 8, border: '1px solid #dee2e6' }}></span> Sparse Vegetation (0.1 – 0.3)</div>
            <div className="d-flex align-items-center"><span style={{ width: 16, height: 16, borderRadius: 2, background: '#d7191c', marginRight: 8, border: '1px solid #dee2e6' }}></span> Bare Soil / Water (&lt; 0.1)</div>
         </div>
      </div>
    </div>
  );
}
