'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import BRAND_CONFIG from '../config/branding';

// Public navigation definition — all features accessible without login
const NAV_ITEMS = [
  { section: 'Overview' },
  { href: '/', label: 'Overview Portal', icon: 'bi-grid-fill' },

  { section: 'Climate Shocks' },
  { href: '/weather', label: 'Rain Forecast', icon: 'bi-cloud-sun' },
  { href: '/frost', label: 'Ground Frost', icon: 'bi-thermometer-snow' },

  { section: 'Plant Health' },
  { href: '/satellite?layer=NDVI', label: 'Vegetation Stress', icon: 'bi-flower2' },
  { href: '/satellite?layer=NDWI', label: 'Water Stress', icon: 'bi-droplet-fill' },
  { href: '/satellite?layer=EVI2', label: 'Growth Monitoring', icon: 'bi-bar-chart-line-fill' },
  { href: '/advisories', label: 'Pest & Disease Warnings', icon: 'bi-shield-exclamation' },

  { section: 'Connect and Collaborate' },
  { href: '/produce', label: 'Produce Records', icon: 'bi-box-seam-fill' },
  { href: '/directories/storage', label: 'Storage Locations', icon: 'bi-snow' },
  { href: '/directories/equipment', label: 'Equipment Providers', icon: 'bi-truck-front' },
  { href: '/directories/soil-labs', label: 'Soil Testing Labs', icon: 'bi-droplet-half' },
  { href: '/agro-waste', label: 'Agro-Waste', icon: 'bi-recycle' },
  { href: '/schemes', label: 'Govt Schemes', icon: 'bi-bank2' },
];

function closeSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  if (sidebar) sidebar.classList.remove('show');
  if (overlay) overlay.classList.remove('show');
}

export default function Sidebar() {
  const pathname = usePathname();

  const handleLinkClick = () => {
    if (window.innerWidth < 992) {
      closeSidebar();
    }
  };

  return (
    <>
      {/* Backdrop overlay — click to close on mobile */}
      <div
        id="sidebar-overlay"
        className="sidebar-overlay"
        onClick={closeSidebar}
        aria-hidden="true"
      />

      <aside className="sidebar" id="sidebar">
        {/* Sidebar Header with close button on mobile */}
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon">{BRAND_CONFIG.logoIcon}</div>
          <div style={{ flex: 1 }}>
            <div className="sidebar-brand-text">{BRAND_CONFIG.name}</div>
            <div className="sidebar-brand-sub">{BRAND_CONFIG.subtitle}</div>
          </div>
          <button
            className="sidebar-close-btn d-lg-none"
            onClick={closeSidebar}
            aria-label="Close sidebar"
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        {/* Public Portal Badge */}
        <div style={{
          margin: '0 12px 12px',
          padding: '8px 12px',
          borderRadius: '10px',
          background: 'rgba(255,255,255,0.06)',
          border: '1px solid rgba(255,255,255,0.09)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}>
          <span style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: '#22c55e',
            display: 'inline-block',
            boxShadow: '0 0 8px #22c55e',
          }} />
          <span style={{ fontSize: '0.74rem', fontWeight: 600, color: 'rgba(255,255,255,0.85)', letterSpacing: '0.02em' }}>
            Public Climate & Agri Portal
          </span>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item, idx) => {
            if (item.section) {
              return (
                <div key={idx} className="sidebar-section-label">
                  {item.section}
                </div>
              );
            }

            // Strip query string from href for pathname matching
            const hrefPath = item.href.split('?')[0];
            const hrefSearch = item.href.includes('?') ? item.href.split('?')[1] : null;
            const isActive = hrefPath === '/'
              ? pathname === '/'
              : pathname.startsWith(hrefPath) &&
                (!hrefSearch || (typeof window !== 'undefined' && window.location.search === `?${hrefSearch}`));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`sidebar-link ${isActive ? 'active' : ''}`}
                onClick={handleLinkClick}
              >
                <i className={`bi ${item.icon}`}></i>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div style={{ padding: '16px 20px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.35)', marginBottom: '4px' }}>
            COVERAGE
          </div>
          <div style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.7)' }}>
            {BRAND_CONFIG.coverage}
          </div>
          <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', marginTop: '8px' }}>
            {BRAND_CONFIG.version} · Open Access
          </div>
        </div>
      </aside>
    </>
  );
}
