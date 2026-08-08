'use client';

import { useEffect, useRef, useState } from 'react';
import { api } from '../../lib/api';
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

export default function FpoOverviewMap({ farmers }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let destroyed = false;

    async function initMap() {
      try {
        loadCSS('https://unpkg.com/leaflet@1.9.4/dist/leaflet.css');
        await loadScript('https://unpkg.com/leaflet@1.9.4/dist/leaflet.js');

        // Wait for Leaflet to fully load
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

        // Fetch farms for all farmers using Promise.all
        const farmsPromises = farmers.map(async farmer => {
            try {
                const res = await api.getFarms(farmer.id);
                if (res.farms && res.farms.length > 0) {
                    const farm = res.farms[0]; // Take the first farm
                    
                    let boundary = null;
                    if (farm.boundary_geojson) {
                        try { boundary = JSON.parse(farm.boundary_geojson); } catch(e){}
                    }
                    
                    let lat = farm.latitude;
                    let lon = farm.longitude;
                    
                    if ((!lat || !lon) && boundary) {
                         if (boundary.type === 'Polygon') {
                            const coords = boundary.coordinates[0];
                            lat = coords.reduce((s, c) => s + c[1], 0) / coords.length;
                            lon = coords.reduce((s, c) => s + c[0], 0) / coords.length;
                        } else if (boundary.type === 'MultiPolygon') {
                            const coords = boundary.coordinates[0][0];
                            lat = coords.reduce((s, c) => s + c[1], 0) / coords.length;
                            lon = coords.reduce((s, c) => s + c[0], 0) / coords.length;
                        }
                    }

                    if (lat && lon) {
                        return {
                            id: farmer.id,
                            name: farmer.name,
                            lat,
                            lon,
                            boundary
                        };
                    }
                }
            } catch(e) {
                console.error("Failed to fetch farm for", farmer.id, e);
            }
            return null;
        });

        const results = await Promise.all(farmsPromises);
        const farmersPayload = results.filter(r => r !== null);

        if (destroyed) return;

        // Fetch NDVI for all farmers
        let ndviDataMap = {};
        if (farmersPayload.length > 0) {
            try {
                const response = await fetch(withBase('/api/farmers-ndvi'), {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ farmers: farmersPayload })
                });
                const res = await response.json();
                
                let items = [];
                if (Array.isArray(res)) {
                    items = res;
                } else if (res && Array.isArray(res.farmers_ndvi)) {
                    items = res.farmers_ndvi;
                } else if (res && Array.isArray(res.data)) {
                    items = res.data;
                } else if (res && res.status === 'Success' && res.farmers) {
                    items = res.farmers;
                }
                
                items.forEach(item => {
                    ndviDataMap[item.id] = item.ndvi;
                });
            } catch (e) {
                console.error("Failed to fetch farmers NDVI", e);
            }
        }

        if (destroyed) return;

        const bounds = L.latLngBounds();
        let hasBounds = false;

        for (const farmerData of farmersPayload) {
            const ndviValue = ndviDataMap[farmerData.id] !== undefined && ndviDataMap[farmerData.id] !== null ? ndviDataMap[farmerData.id] : 'N/A';
            const color = getNdviColor(ndviValue);
            
            if (farmerData.boundary) {
                const geoJsonLayer = L.geoJSON(farmerData.boundary, {
                    style: { color: '#2563eb', weight: 2, fillColor: '#3b82f6', fillOpacity: 0.4 }
                }).addTo(map);
                bounds.extend(geoJsonLayer.getBounds());
                hasBounds = true;
            } else {
                bounds.extend([farmerData.lat, farmerData.lon]);
                hasBounds = true;
            }

            const ndviDisplay = typeof ndviValue === 'number' ? ndviValue.toFixed(2) : 'N/A';
            const textColor = (color === '#1a9641' || color === '#d7191c' || color === '#6b7280') ? 'white' : '#333';
            
            const customIcon = L.divIcon({
                className: 'custom-ndvi-marker',
                html: `<div style="background-color: ${color}; color: ${textColor}; border: 2px solid white; border-radius: 12px; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 11px; box-shadow: 0 2px 5px rgba(0,0,0,0.3);">${ndviDisplay}</div>`,
                iconSize: [40, 24],
                iconAnchor: [20, 12],
                popupAnchor: [0, -12]
            });

            const marker = L.marker([farmerData.lat, farmerData.lon], { icon: customIcon }).addTo(map);
            marker.bindPopup(`
                <div style="text-align: center; padding: 8px;">
                    <strong style="font-size: 1.1rem; display: block; margin-bottom: 4px;">${farmerData.name}</strong>
                    <span style="font-size: 0.85rem; color: #6c757d;">Location: ${farmerData.lat.toFixed(4)}, ${farmerData.lon.toFixed(4)}</span><br/>
                    <hr style="margin: 8px 0; border: none; border-top: 1px solid #dee2e6;" />
                    <span style="font-size: 0.85rem; color: #6c757d;">Mean NDVI</span><br/>
                    <span style="font-size: 1.5rem; font-weight: bold; color: ${color};">${typeof ndviValue === 'number' ? ndviValue.toFixed(4) : ndviValue}</span>
                </div>
            `);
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
    
    if (farmers && farmers.length > 0) {
        initMap();
    } else {
        setLoading(false); // No farmers to show
    }

    return () => {
      destroyed = true;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [farmers]);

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
