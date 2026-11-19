'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import BRAND_CONFIG from '../config/branding';

const ROUTE_TITLES = {
  '/weather': { title: 'Rain Forecast', category: 'Climate Shocks', icon: 'bi-cloud-sun' },
  '/frost': { title: 'Ground Frost', category: 'Climate Shocks', icon: 'bi-thermometer-snow' },
  '/satellite': { title: 'Satellite Monitoring', category: 'Plant Health', icon: 'bi-flower2' },
  '/advisories': { title: 'Pest & Disease Warnings', category: 'Plant Health', icon: 'bi-shield-exclamation' },
  '/produce': { title: 'Produce Records', category: 'Connect & Collaborate', icon: 'bi-box-seam-fill' },
  '/directories/storage': { title: 'Storage Locations', category: 'Connect & Collaborate', icon: 'bi-snow' },
  '/directories/equipment': { title: 'Equipment Providers', category: 'Connect & Collaborate', icon: 'bi-truck-front-fill' },
  '/directories/soil-labs': { title: 'Soil Testing Labs', category: 'Connect & Collaborate', icon: 'bi-droplet-half' },
  '/agro-waste': { title: 'Agro-Waste Directory', category: 'Connect & Collaborate', icon: 'bi-recycle' },
  '/schemes': { title: 'Govt Schemes & Subsidies', category: 'Connect & Collaborate', icon: 'bi-bank2' },
};

export default function TopNav() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const currentRoute = ROUTE_TITLES[pathname] || null;

  return (
    <header className="topnav border-bottom bg-white shadow-sm" style={{ minHeight: '64px' }}>
      <div className="container-fluid d-flex align-items-center justify-content-between px-3 px-lg-4" style={{ maxWidth: '1440px', margin: '0 auto' }}>
        
        {/* Brand & Home Link */}
        <div className="d-flex align-items-center gap-3">
          <Link href="/" className="text-decoration-none d-flex align-items-center gap-2">
            <span style={{ fontSize: '1.4rem' }}>{BRAND_CONFIG.logoIcon}</span>
            <div className="d-flex flex-column">
              <span className="fw-bold" style={{ color: 'var(--agri-text-primary)', fontSize: '1.1rem', letterSpacing: '-0.3px', lineHeight: 1.1 }}>
                {BRAND_CONFIG.name}
              </span>
              <span className="text-muted" style={{ fontSize: '0.68rem', letterSpacing: '0.02em' }}>
                Open Agricultural Intelligence
              </span>
            </div>
          </Link>

          {/* Breadcrumb or Back Button */}
          {!isHome && (
            <div className="d-flex align-items-center gap-2 ms-2 ms-md-3 ps-2 ps-md-3 border-start">
              <Link
                href="/"
                className="btn btn-sm btn-outline-secondary rounded-pill d-inline-flex align-items-center gap-1 shadow-sm"
                style={{ fontSize: '0.78rem', padding: '4px 12px' }}
              >
                <i className="bi bi-arrow-left"></i>
                <span>All Features</span>
              </Link>

              {currentRoute && (
                <div className="d-none d-md-flex align-items-center gap-2 ms-1">
                  <span className="text-muted small">/</span>
                  <span className="badge bg-light text-secondary border" style={{ fontSize: '0.75rem' }}>
                    {currentRoute.category}
                  </span>
                  <span className="fw-bold text-dark" style={{ fontSize: '0.85rem' }}>
                    <i className={`bi ${currentRoute.icon} me-1 text-primary`}></i>
                    {currentRoute.title}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Home Navigation Jump Anchors */}
        {isHome && (
          <nav className="d-none d-lg-flex align-items-center gap-1">
            <a
              href="#climate-shocks"
              className="btn btn-sm btn-light rounded-pill px-3 py-1 text-secondary fw-semibold"
              style={{ fontSize: '0.8rem' }}
            >
              <i className="bi bi-cloud-sun text-primary me-1"></i> Climate Shocks
            </a>
            <a
              href="#plant-health"
              className="btn btn-sm btn-light rounded-pill px-3 py-1 text-secondary fw-semibold"
              style={{ fontSize: '0.8rem' }}
            >
              <i className="bi bi-flower2 text-success me-1"></i> Plant Health
            </a>
            <a
              href="#connect-collaborate"
              className="btn btn-sm btn-light rounded-pill px-3 py-1 text-secondary fw-semibold"
              style={{ fontSize: '0.8rem' }}
            >
              <i className="bi bi-people text-warning me-1"></i> Connect & Collaborate
            </a>
          </nav>
        )}

        {/* Right Info: State coverage */}
        <div className="d-flex align-items-center gap-2">
          <div className="d-flex align-items-center gap-2 px-3 py-1 rounded-pill bg-light border" style={{ fontSize: '0.78rem', color: '#475569' }}>
            <i className="bi bi-geo-alt-fill text-danger"></i>
            <span className="fw-semibold">Uttar Pradesh</span>
          </div>

          {!isHome && (
            <Link
              href="/"
              className="btn btn-sm btn-success rounded-pill d-none d-sm-inline-flex align-items-center gap-1"
              style={{ fontSize: '0.78rem', padding: '5px 12px' }}
            >
              <i className="bi bi-grid-fill"></i>
              <span>Feature Hub</span>
            </Link>
          )}
        </div>

      </div>
    </header>
  );
}
