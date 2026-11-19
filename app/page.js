'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import BRAND_CONFIG from './config/branding';

const UP_DISTRICTS = [
  'AGRA', 'ALIGARH', 'AMBEDKAR NAGAR', 'AMETHI', 'AMROHA', 'AURAIYA', 'AYODHYA',
  'AZAMGARH', 'BAGHPAT', 'BAHRAICH', 'BALLIA', 'BALRAMPUR', 'BANDA', 'BARABANKI',
  'BAREILLY', 'BASTI', 'BHADOHI', 'BIJNOR', 'BUDAUN', 'BULANDSHAHR', 'CHANDAULI',
  'CHITRAKOOT', 'DEORIA', 'ETAH', 'ETAWAH', 'FARRUKHABAD', 'FATEHPUR', 'FIROZABAD',
  'GAUTAM BUDDHA NAGAR', 'GHAZIABAD', 'GHAZIPUR', 'GONDA', 'GORAKHPUR', 'HAMIRPUR',
  'HAPUR', 'HARDOI', 'HATHRAS', 'JALAUN', 'JAUNPUR', 'JHANSI', 'KANNAUJ',
  'KANPUR DEHAT', 'KANPUR NAGAR', 'KASGANJ', 'KAUSHAMBI', 'KHERI', 'KUSHINAGAR',
  'LALITPUR', 'LUCKNOW', 'MAHARAJGANJ', 'MAHOBA', 'MAINPURI', 'MATHURA', 'MAU',
  'MEERUT', 'MIRZAPUR', 'MORADABAD', 'MUZAFFARNAGAR', 'PILIBHIT', 'PRATAPGARH',
  'PRAYAGRAJ', 'RAEBARELI', 'RAMPUR', 'SAHARANPUR', 'SAMBHAL', 'SANT KABIR NAGAR',
  'SHAHJAHANPUR', 'SHAMLI', 'SHRAVASTI', 'SIDDHARTHNAGAR', 'SITAPUR', 'SONBHADRA',
  'SULTANPUR', 'UNNAO', 'VARANASI'
];

const PILLARS = [
  {
    id: 'climate-shocks',
    title: 'Climate Shocks',
    subtitle: 'Predictive weather risks, surface temperatures, and cold waves',
    icon: 'bi-cloud-lightning-rain-fill',
    badge: 'Near Real-Time',
    badgeColor: 'bg-primary-subtle text-primary border border-primary-subtle',
    features: [
      {
        href: '/weather',
        label: 'Rain Forecast',
        desc: 'Multi-day precipitation models, rainfall probability curves, and temperature trends.',
        icon: 'bi-cloud-sun-fill',
        accent: '#0284c7',
        bg: '#f0f9ff',
        tag: 'Weather Radar',
        keywords: 'rain weather forecast temperature rain radar precipitation climate',
      },
      {
        href: '/frost',
        label: 'Ground Frost',
        desc: 'Satellite surface minimum temperatures (MODIS/ERA5), hoar frost alerts, and pooling risk.',
        icon: 'bi-thermometer-snow',
        accent: '#7c3aed',
        bg: '#faf5ff',
        tag: 'GEE Earth Engine',
        keywords: 'frost cold freeze temperature surface winter hoar chill',
      },
    ],
  },
  {
    id: 'plant-health',
    title: 'Plant Health',
    subtitle: 'Earth observation indices and pest outbreak advisories',
    icon: 'bi-flower2',
    badge: 'Sentinel-2 & AI',
    badgeColor: 'bg-success-subtle text-success border border-success-subtle',
    features: [
      {
        href: '/satellite?layer=NDVI',
        label: 'Vegetation Stress (NDVI)',
        desc: 'Normalized Difference Vegetation Index tracking chlorophyll absorption and crop vigor.',
        icon: 'bi-flower2',
        accent: '#16a34a',
        bg: '#f0fdf4',
        tag: 'Canopy Health',
        keywords: 'ndvi vegetation stress chlorophyll vigor crop green satellite',
      },
      {
        href: '/satellite?layer=NDWI',
        label: 'Water Stress (NDWI)',
        desc: 'Normalized Difference Water Index monitoring canopy hydration and irrigation stress.',
        icon: 'bi-droplet-fill',
        accent: '#0284c7',
        bg: '#f0f9ff',
        tag: 'Moisture Index',
        keywords: 'ndwi water stress moisture drought irrigation hydration satellite',
      },
      {
        href: '/satellite?layer=EVI2',
        label: 'Growth Monitoring (EVI2)',
        desc: 'Enhanced Vegetation Index 2 adjusted for soil brightness and dense biomass canopy.',
        icon: 'bi-bar-chart-line-fill',
        accent: '#d97706',
        bg: '#fffbeb',
        tag: 'Biomass & Growth',
        keywords: 'evi evi2 biomass growth canopy density satellite',
      },
      {
        href: '/advisories',
        label: 'Pest & Disease Warnings',
        desc: 'Outbreak risk predictions and management advisories for major Uttar Pradesh crops.',
        icon: 'bi-shield-exclamation',
        accent: '#dc2626',
        bg: '#fef2f2',
        tag: 'Outbreak Alerts',
        keywords: 'pest disease outbreak warning blast blight stem borer advisory spray',
      },
    ],
  },
  {
    id: 'connect-collaborate',
    title: 'Connect and Collaborate',
    subtitle: 'Open agricultural marketplaces, directories, and public welfare',
    icon: 'bi-people-fill',
    badge: 'Open Directory',
    badgeColor: 'bg-warning-subtle text-warning-emphasis border border-warning-subtle',
    features: [
      {
        href: '/produce',
        label: 'Produce Records',
        desc: 'Catalog of harvested crops, varieties, quantity, and grade available across districts.',
        icon: 'bi-box-seam-fill',
        accent: '#15803d',
        bg: '#f0fdf4',
        tag: 'Marketplace',
        keywords: 'produce records harvest harvest crops yield quantity grade mandi market',
      },
      {
        href: '/directories/storage',
        label: 'Storage Locations',
        desc: 'Cold storages, grain silos, and warehouse facilities mapped with capacity details.',
        icon: 'bi-snow',
        accent: '#0369a1',
        bg: '#f0f9ff',
        tag: 'Cold Storage',
        keywords: 'storage cold warehouse silo godown capacity potato wheat grain',
      },
      {
        href: '/directories/equipment',
        label: 'Equipment Providers',
        desc: 'Custom hiring centers, tractors, harvesters, and implement rentals with rates.',
        icon: 'bi-truck-front-fill',
        accent: '#b45309',
        bg: '#fffbeb',
        tag: 'Farm Machinery',
        keywords: 'equipment machinery tractor harvester implements rent rental custom hiring',
      },
      {
        href: '/directories/soil-labs',
        label: 'Soil Testing Labs',
        desc: 'Government and private soil testing laboratories providing nutrient analysis.',
        icon: 'bi-droplet-half',
        accent: '#0f766e',
        bg: '#f0fdfa',
        tag: 'Soil Health',
        keywords: 'soil test lab testing nutrient npk fertilizer health card',
      },
      {
        href: '/agro-waste',
        label: 'Agro-Waste',
        desc: 'Crop residue, stubble, and biomass listings connecting farmers to bio-energy buyers.',
        icon: 'bi-recycle',
        accent: '#16a34a',
        bg: '#f0fdf4',
        tag: 'Circular Economy',
        keywords: 'waste agro biomass stubble straw parali residue energy compost',
      },
      {
        href: '/schemes',
        label: 'Govt Schemes',
        desc: 'Subsidies, PM-KISAN, crop insurance (PMFBY), and direct benefit transfers.',
        icon: 'bi-bank2',
        accent: '#4338ca',
        bg: '#eef2ff',
        tag: 'Govt Benefits',
        keywords: 'govt schemes subsidies pm-kisan pmfby insurance benefit transfer grant',
      },
    ],
  },
];

export default function PublicPortalHomePage() {
  const [selectedDistrict, setSelectedDistrict] = useState('LUCKNOW');
  const [searchQuery, setSearchQuery] = useState('');
  const [activePillarFilter, setActivePillarFilter] = useState('all');

  // Filter features based on search query and active tab
  const filteredPillars = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return PILLARS.map((pillar) => {
      if (activePillarFilter !== 'all' && pillar.id !== activePillarFilter) {
        return null;
      }

      const matchingFeatures = pillar.features.filter((feat) => {
        if (!query) return true;
        return (
          feat.label.toLowerCase().includes(query) ||
          feat.desc.toLowerCase().includes(query) ||
          feat.tag.toLowerCase().includes(query) ||
          feat.keywords.toLowerCase().includes(query)
        );
      });

      if (matchingFeatures.length === 0) return null;

      return {
        ...pillar,
        features: matchingFeatures,
      };
    }).filter(Boolean);
  }, [searchQuery, activePillarFilter]);

  return (
    <div className="portal-container pb-5">
      {/* ════════════════ HERO BANNER ════════════════ */}
      <div className="portal-hero mb-4">
        <div className="row align-items-center g-4">
          <div className="col-lg-8">
            <div className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill bg-white border mb-3 shadow-sm">
              <span className="live-dot" />
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--agri-primary)' }}>
                Open Agricultural & Climate Gateway · Uttar Pradesh
              </span>
            </div>

            <h1 className="display-6 fw-bold mb-2" style={{ color: 'var(--agri-text-primary)', letterSpacing: '-0.5px' }}>
              {BRAND_CONFIG.name} — <span style={{ color: 'var(--agri-primary)' }}>{BRAND_CONFIG.subtitle}</span>
            </h1>

            <p className="lead text-secondary mb-4" style={{ fontSize: '1.02rem', maxWidth: '700px', lineHeight: 1.6 }}>
              All 12 planetary observation and farm intelligence features are accessible directly from this hub. Select any feature below to launch immediately—no login or registration required.
            </p>

            {/* Quick District Switcher & Quick Launchers */}
            <div className="d-flex align-items-center gap-3 flex-wrap">
              <div className="d-flex align-items-center gap-2 bg-white px-3 py-2 rounded-3 border shadow-sm" style={{ minWidth: '260px' }}>
                <i className="bi bi-geo-alt-fill text-danger fs-5"></i>
                <div style={{ flex: 1 }}>
                  <label htmlFor="district-select" className="d-block text-muted" style={{ fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase' }}>
                    Regional Focus District
                  </label>
                  <select
                    id="district-select"
                    className="form-select form-select-sm border-0 p-0 fw-bold shadow-none"
                    value={selectedDistrict}
                    onChange={(e) => setSelectedDistrict(e.target.value)}
                    style={{ fontSize: '0.9rem', color: 'var(--agri-text-primary)', cursor: 'pointer' }}
                  >
                    {UP_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d} District
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="d-flex gap-2 flex-wrap">
                <Link href="/weather" prefetch={false} className="btn btn-sm btn-primary rounded-pill px-3 py-2 fw-semibold shadow-sm">
                  <i className="bi bi-cloud-sun me-1"></i> Rain Forecast
                </Link>
                <Link href="/frost" prefetch={false} className="btn btn-sm btn-outline-primary rounded-pill px-3 py-2 fw-semibold">
                  <i className="bi bi-thermometer-snow me-1"></i> Ground Frost
                </Link>
                <Link href="/satellite?layer=NDVI" prefetch={false} className="btn btn-sm btn-outline-success rounded-pill px-3 py-2 fw-semibold">
                  <i className="bi bi-flower2 me-1"></i> Vegetation Stress
                </Link>
                <Link href="/advisories" prefetch={false} className="btn btn-sm btn-outline-danger rounded-pill px-3 py-2 fw-semibold">
                  <i className="bi bi-shield-exclamation me-1"></i> Pest Warnings
                </Link>
              </div>
            </div>
          </div>

          <div className="col-lg-4 d-none d-lg-block">
            <div className="p-4 rounded-4 shadow-sm border bg-white text-center">
              <div style={{ fontSize: '3.2rem', marginBottom: '8px' }}>📡</div>
              <h5 className="fw-bold mb-1" style={{ color: 'var(--agri-text-primary)' }}>12 Public Intelligence Tools</h5>
              <p className="text-muted small mb-3">
                Pre-configured for 75 districts of Uttar Pradesh across weather forecasting, Sentinel-2 vegetation health, and open agricultural directories.
              </p>
              <div className="d-flex justify-content-center gap-3 pt-3 border-top">
                <div>
                  <div className="fw-bold text-success fs-5">75</div>
                  <div className="text-muted" style={{ fontSize: '0.7rem' }}>Districts</div>
                </div>
                <div className="border-end"></div>
                <div>
                  <div className="fw-bold text-primary fs-5">3</div>
                  <div className="text-muted" style={{ fontSize: '0.7rem' }}>Core Pillars</div>
                </div>
                <div className="border-end"></div>
                <div>
                  <div className="fw-bold text-warning fs-5">100%</div>
                  <div className="text-muted" style={{ fontSize: '0.7rem' }}>Free Public Access</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ════════════════ FILTER & SEARCH BAR ════════════════ */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-3 mb-4 p-3 bg-white rounded-4 border shadow-sm">
        {/* Category Filter Pills */}
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <button
            type="button"
            className={`btn btn-sm rounded-pill px-3 py-2 fw-semibold ${activePillarFilter === 'all' ? 'btn-success text-white' : 'btn-light text-secondary border'}`}
            onClick={() => setActivePillarFilter('all')}
          >
            All Features (12)
          </button>
          <button
            type="button"
            className={`btn btn-sm rounded-pill px-3 py-2 fw-semibold ${activePillarFilter === 'climate-shocks' ? 'btn-primary text-white' : 'btn-light text-secondary border'}`}
            onClick={() => setActivePillarFilter('climate-shocks')}
          >
            <i className="bi bi-cloud-lightning-rain me-1"></i> Climate Shocks (2)
          </button>
          <button
            type="button"
            className={`btn btn-sm rounded-pill px-3 py-2 fw-semibold ${activePillarFilter === 'plant-health' ? 'btn-success text-white' : 'btn-light text-secondary border'}`}
            onClick={() => setActivePillarFilter('plant-health')}
          >
            <i className="bi bi-flower2 me-1"></i> Plant Health (4)
          </button>
          <button
            type="button"
            className={`btn btn-sm rounded-pill px-3 py-2 fw-semibold ${activePillarFilter === 'connect-collaborate' ? 'btn-warning text-dark' : 'btn-light text-secondary border'}`}
            onClick={() => setActivePillarFilter('connect-collaborate')}
          >
            <i className="bi bi-people me-1"></i> Connect & Collaborate (6)
          </button>
        </div>

        {/* Real-time Feature Search */}
        <div className="position-relative" style={{ minWidth: '280px', width: '100%', maxWidth: '340px' }}>
          <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
          <input
            type="text"
            className="form-control form-control-sm rounded-pill ps-5 py-2 border"
            placeholder="Search tools (e.g., frost, ndvi, storage)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              className="btn btn-sm position-absolute top-50 end-0 translate-middle-y me-2 p-0 text-muted border-0 bg-transparent"
              onClick={() => setSearchQuery('')}
            >
              <i className="bi bi-x-circle-fill"></i>
            </button>
          )}
        </div>
      </div>

      {/* ════════════════ 3 PILLARS SECTIONS ════════════════ */}
      <div className="row g-4">
        {filteredPillars.map((pillar) => (
          <div key={pillar.id} id={pillar.id} className="col-12">
            <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
              <div>
                <h4 className="fw-bold mb-0 d-flex align-items-center gap-2" style={{ color: 'var(--agri-text-primary)', fontSize: '1.25rem' }}>
                  <i className={`bi ${pillar.icon}`} style={{ color: 'var(--agri-primary)' }}></i>
                  {pillar.title}
                </h4>
                <div className="text-muted small mt-1">{pillar.subtitle}</div>
              </div>
              <span className={`badge rounded-pill ${pillar.badgeColor} px-3 py-2`} style={{ fontSize: '0.72rem' }}>
                {pillar.badge}
              </span>
            </div>

            {/* Feature Cards Grid */}
            <div className="row g-3">
              {pillar.features.map((feat) => (
                <div
                  key={feat.href}
                  className={
                    pillar.features.length === 2
                      ? 'col-md-6'
                      : pillar.features.length === 4
                      ? 'col-sm-6 col-lg-3'
                      : 'col-sm-6 col-lg-4'
                  }
                >
                  <Link href={feat.href} prefetch={false} className="text-decoration-none h-100 d-block">
                    <div
                      className="card h-100 border-0 shadow-sm feature-card"
                      style={{
                        borderRadius: '16px',
                        background: '#ffffff',
                        border: '1px solid #eef2f6',
                        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                      }}
                    >
                      <div className="card-body p-4 d-flex flex-column">
                        <div className="d-flex justify-content-between align-items-start mb-3">
                          <div
                            style={{
                              width: '48px',
                              height: '48px',
                              borderRadius: '14px',
                              background: feat.bg,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '1.35rem',
                              color: feat.accent,
                            }}
                          >
                            <i className={`bi ${feat.icon}`}></i>
                          </div>
                          <span
                            className="badge rounded-pill"
                            style={{
                              background: feat.bg,
                              color: feat.accent,
                              fontSize: '0.72rem',
                              fontWeight: 600,
                              border: `1px solid ${feat.accent}30`,
                            }}
                          >
                            {feat.tag}
                          </span>
                        </div>

                        <h5 className="fw-bold mb-2" style={{ fontSize: '1.08rem', color: 'var(--agri-text-primary)' }}>
                          {feat.label}
                        </h5>

                        <p className="text-secondary small mb-4 flex-grow-1" style={{ lineHeight: '1.5', fontSize: '0.84rem' }}>
                          {feat.desc}
                        </p>

                        <div
                          className="d-flex align-items-center justify-content-between pt-3 border-top"
                          style={{ color: feat.accent, fontSize: '0.86rem', fontWeight: 600 }}
                        >
                          <span>Open Tool</span>
                          <i className="bi bi-arrow-right"></i>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        ))}

        {filteredPillars.length === 0 && (
          <div className="col-12">
            <div className="text-center p-5 bg-white rounded-4 border shadow-sm">
              <i className="bi bi-search text-muted mb-3 d-block" style={{ fontSize: '2.5rem' }}></i>
              <h5 className="fw-bold text-muted">No features found matching "{searchQuery}"</h5>
              <p className="text-muted small mb-3">Try searching for keywords like "rain", "frost", "ndvi", "storage", or "schemes".</p>
              <button className="btn btn-sm btn-outline-success rounded-pill px-3" onClick={() => { setSearchQuery(''); setActivePillarFilter('all'); }}>
                Reset Filters
              </button>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .portal-hero {
          background: #ffffff;
          border: 1px solid var(--agri-border);
          border-radius: 20px;
          padding: 32px;
          box-shadow: 0 2px 12px rgba(27, 94, 55, 0.04);
        }

        .live-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #16a34a;
          display: inline-block;
        }

        .feature-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.06) !important;
          border-color: var(--agri-primary-light) !important;
        }

        @media (max-width: 768px) {
          .portal-hero {
            padding: 20px 16px;
          }
        }
      `}</style>
    </div>
  );
}
