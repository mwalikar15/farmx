'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../lib/AuthContext';
import { USERS } from '../lib/auth';
import BRAND_CONFIG from '../config/branding';
import { withBase } from '../lib/basePath';

const ROLE_INFO = {
  system_admin:  { icon: 'bi-shield-fill-check', color: '#1565C0', bg: '#E3F2FD', label: 'System Admin', desc: 'Full platform access — farmers, FPOs, content & broadcasts' },
  fpo_admin:     { icon: 'bi-building-fill',       color: '#2E7D32', bg: '#E8F5E9', label: 'FPO Admin',    desc: 'Manage your FPO farmers, produce uploads & broadcasts'  },
  fpo:           { icon: 'bi-building',            color: '#6A1B9A', bg: '#F3E5F5', label: 'Only FPO',     desc: 'Only FPO level views and dashboards'                     },
  aadhatiya:     { icon: 'bi-shop-window',          color: '#E65100', bg: '#FBE9E7', label: 'Aadhatiya / Dalal', desc: 'Read-only produce marketplace — no farmer PII'       },
  agronomist:    { icon: 'bi-journal-richtext',     color: '#00695C', bg: '#E0F2F1', label: 'Agronomist / R&D', desc: 'Author advisories, POP content & education library'   },
  farmer:        { icon: 'bi-person-lines-fill',    color: '#558B2F', bg: '#F1F8E9', label: 'Farmer',      desc: 'Your profile, crops, produce, weather & advisories'       },
};

const DEMO_ACCOUNTS = Object.values(USERS).map(u => ({
  username: u.username,
  password: u.password,
  role: u.role,
  name: u.name,
}));

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [showPw, setShowPw]     = useState(false);
  const [selected, setSelected] = useState(null);

  const handleQuickFill = (account) => {
    setUsername(account.username);
    setPassword(account.password);
    setSelected(account.role);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    await new Promise(r => setTimeout(r, 500));
    const user = login(username.trim(), password);
    setLoading(false);
    if (!user) {
      setError('Invalid username or password. Please select one of the demo accounts below.');
      return;
    }
    router.push('/');
  };

  const roleInfo = selected ? ROLE_INFO[selected] : null;

  return (
    <div className="login-container">
      <div className="login-grid">

        {/* ════════════════ LEFT: TERRAGRID BRANDING POSTER ════════════════ */}
        <div className="brand-poster-card">
          {/* Top Brand Header */}
          <div className="brand-poster-header">
            <div>
              {/* Top Accent Line */}
              <div className="accent-line-top" />
              
              <h1 className="brand-title">
                Terra<span className="brand-title-sub">Grid</span>
              </h1>
              <p className="brand-subtitle">
                AI for climate risk management
              </p>

              {/* Middle Accent Line */}
              <div className="accent-line-middle" />

              <div className="brand-tagline-left">
                <div>A SAFER PLANET</div>
                <div>A STRONGER TOMORROW</div>
              </div>
            </div>

            {/* Right Vertical Divider & Tagline */}
            <div className="brand-tagline-right">
              <div className="tagline-divider" />
              <div className="tagline-text">
                PEOPLE<br />
                KNOWLEDGE<br />
                ACTION<br />
                FOR A<br />
                RESILIENT<br />
                TOMORROW
              </div>
            </div>
          </div>

          {/* Center Satellite Image Visual */}
          <div className="satellite-visual-container">
            <img
              src={withBase('/terragrid_satellite_earth.png')}
              alt="TerraGrid Climate Satellite"
              className="satellite-image"
            />
            {/* Top & Bottom gradient fades */}
            <div className="fade-top" />
            <div className="fade-bottom" />
          </div>

          {/* Lower Content & 4 Feature Pillars */}
          <div className="brand-poster-content">
            <p className="platform-description">
              TerraGrid is a digital platform to monitor and manage climate risks at planet scale.
            </p>

            {/* 4 Pillars Grid */}
            <div className="pillars-grid">
              {/* Item 1 */}
              <div className="pillar-item pillar-border-right">
                <div className="pillar-icon">
                  <i className="bi bi-layers" />
                </div>
                <div className="pillar-label">
                  Satellite intelligence
                </div>
              </div>

              {/* Item 2 */}
              <div className="pillar-item pillar-border-right">
                <div className="pillar-icon">
                  <i className="bi bi-chat-square-dots" />
                </div>
                <div className="pillar-label">
                  Knowledge in Local languages
                </div>
              </div>

              {/* Item 3 */}
              <div className="pillar-item pillar-border-right">
                <div className="pillar-icon">
                  <i className="bi bi-people" />
                </div>
                <div className="pillar-label">
                  Connect Stakeholders
                </div>
              </div>

              {/* Item 4 */}
              <div className="pillar-item">
                <div className="pillar-icon">
                  <i className="bi bi-globe2" />
                </div>
                <div className="pillar-label">
                  Large scale automatic monitoring
                </div>
              </div>
            </div>
          </div>

          {/* Footer Bar */}
          <div className="brand-poster-footer">
            <div>TERRAGRID.IN</div>
            <div className="brand-footer-divider" />
            <div>CLIMATE INTELLIGENCE FOR A BETTER TOMORROW</div>
          </div>
        </div>

        {/* ════════════════ RIGHT: INTERACTIVE LOGIN FORM ════════════════ */}
        <div className="login-card">
          <div style={{ marginBottom: '28px' }}>
            <div className="access-badge">
              <i className="bi bi-shield-lock-fill" /> ACCESS PORTAL
            </div>
            <h2 className="login-heading">
              Sign In to TerraGrid
            </h2>
            <p className="login-subheading">
              Select a demo role below or enter your platform credentials
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="error-alert">
              <i className="bi bi-exclamation-triangle-fill" style={{ fontSize: '1.1rem' }} />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '18px' }}>
              <label className="input-label">
                Username
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="login-username"
                  type="text"
                  value={username}
                  onChange={e => { setUsername(e.target.value); setError(''); }}
                  placeholder="Enter username (e.g. admin)"
                  autoComplete="username"
                  className="form-input"
                  required
                />
                <i className="bi bi-person input-icon" />
              </div>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label className="input-label">
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="login-password"
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={e => { setPassword(e.target.value); setError(''); }}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="form-input password-input"
                  required
                />
                <i className="bi bi-lock input-icon" />
                <button
                  type="button"
                  onClick={() => setShowPw(v => !v)}
                  className="password-toggle-btn"
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                >
                  <i className={`bi ${showPw ? 'bi-eye-slash' : 'bi-eye'}`} style={{ fontSize: '1.05rem' }} />
                </button>
              </div>
            </div>

            {/* Selected Role Info Preview */}
            {roleInfo && (
              <div style={{
                marginBottom: '20px',
                padding: '14px',
                borderRadius: '12px',
                background: roleInfo.bg,
                border: `1.5px solid ${roleInfo.color}33`,
                display: 'flex',
                gap: '12px',
                alignItems: 'center',
              }}>
                <div style={{
                  width: '36px', height: '36px', borderRadius: '10px',
                  background: roleInfo.color, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0, boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
                }}>
                  <i className={`bi ${roleInfo.icon}`} style={{ color: '#fff', fontSize: '1.1rem' }} />
                </div>
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 800, color: roleInfo.color }}>{roleInfo.label}</div>
                  <div style={{ fontSize: '0.76rem', color: '#475569', lineHeight: 1.3, marginTop: '2px' }}>{roleInfo.desc}</div>
                </div>
              </div>
            )}

            <button
              id="login-submit"
              type="submit"
              disabled={loading}
              className="submit-btn"
              style={{
                background: loading ? '#94a3b8' : 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow: loading ? 'none' : '0 8px 20px -4px rgba(2, 132, 199, 0.4)',
              }}
            >
              {loading ? (
                <>
                  <span className="spinner-icon" />
                  Authenticating…
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <i className="bi bi-arrow-right-short" style={{ fontSize: '1.3rem' }} />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="demo-divider">
            <div className="divider-line" />
            <span className="divider-text">
              Quick Demo Login
            </span>
            <div className="divider-line" />
          </div>

          {/* Quick-fill Account Grid */}
          <div className="demo-accounts-grid">
            {DEMO_ACCOUNTS.map(acc => {
              const ri = ROLE_INFO[acc.role];
              const isActive = acc.role === selected;
              return (
                <button
                  key={acc.username}
                  id={`demo-${acc.username}`}
                  type="button"
                  onClick={() => handleQuickFill(acc)}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '10px',
                    border: isActive ? `2px solid ${ri.color}` : '1.5px solid #e2e8f0',
                    background: isActive ? ri.bg : '#ffffff',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.15s',
                    outline: 'none',
                    boxShadow: isActive ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                    <i className={`bi ${ri.icon}`} style={{ color: ri.color, fontSize: '0.88rem' }} />
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, color: ri.color }}>{ri.label}</span>
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#64748b', fontFamily: 'monospace' }}>
                    {acc.username}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

      </div>

      {/* Responsive Styles */}
      <style jsx global>{`
        .login-container {
          min-height: 100vh;
          background-color: #0c1017;
          background-image: radial-gradient(circle at 50% 0%, #172033 0%, #0c1017 75%);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 32px 24px;
          font-family: 'Inter', system-ui, -apple-system, sans-serif;
          color: #1a1a1a;
          box-sizing: border-box;
        }

        .login-grid {
          width: 100%;
          max-width: 1240px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 32px;
          align-items: stretch;
        }

        .brand-poster-card {
          background: #ffffff;
          border-radius: 24px;
          overflow: hidden;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.1);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          position: relative;
        }

        .brand-poster-header {
          padding: 36px 40px 20px;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }

        .accent-line-top {
          width: 48px;
          height: 3px;
          background-color: #1a1a1a;
          margin-bottom: 16px;
        }

        .brand-title {
          font-size: 2.8rem;
          font-weight: 800;
          color: #111827;
          letter-spacing: -1px;
          margin: 0;
          line-height: 1;
        }

        .brand-title-sub {
          color: #4b5563;
          font-weight: 400;
        }

        .brand-subtitle {
          font-size: 1.25rem;
          font-weight: 500;
          color: #374151;
          margin: 8px 0 0 0;
          letter-spacing: -0.2px;
        }

        .accent-line-middle {
          width: 48px;
          height: 2px;
          background-color: #9ca3af;
          margin: 14px 0 14px;
        }

        .brand-tagline-left {
          font-size: 0.75rem;
          font-weight: 700;
          color: #4b5563;
          letter-spacing: 2px;
          line-height: 1.6;
        }

        .brand-tagline-right {
          display: flex;
          gap: 16px;
          align-items: flex-start;
        }

        .tagline-divider {
          width: 1px;
          height: 120px;
          background-color: #d1d5db;
        }

        .tagline-text {
          font-size: 0.68rem;
          font-weight: 700;
          color: #6b7280;
          letter-spacing: 2.5px;
          line-height: 1.6;
          text-transform: uppercase;
        }

        .satellite-visual-container {
          position: relative;
          width: 100%;
          height: 280px;
          overflow: hidden;
          margin: 10px 0;
          background-color: #050b14;
        }

        .satellite-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          filter: contrast(1.05) brightness(1.02);
        }

        .fade-top {
          position: absolute;
          top: 0; left: 0; right: 0; height: 40px;
          background: linear-gradient(to bottom, #ffffff 0%, rgba(255,255,255,0) 100%);
        }

        .fade-bottom {
          position: absolute;
          bottom: 0; left: 0; right: 0; height: 40px;
          background: linear-gradient(to top, #ffffff 0%, rgba(255,255,255,0) 100%);
        }

        .brand-poster-content {
          padding: 0 36px 32px;
        }

        .platform-description {
          font-size: 1.05rem;
          font-weight: 600;
          color: #1f2937;
          text-align: center;
          line-height: 1.45;
          margin-bottom: 28px;
          max-width: 90%;
          margin: 0 auto 28px;
        }

        .pillars-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
          text-align: center;
          position: relative;
        }

        .pillar-item {
          padding: 0 4px;
        }

        .pillar-border-right {
          border-right: 1px solid #e5e7eb;
        }

        .pillar-icon {
          font-size: 1.6rem;
          color: #1f2937;
          margin-bottom: 8px;
        }

        .pillar-label {
          font-size: 0.76rem;
          font-weight: 600;
          color: #374151;
          line-height: 1.3;
        }

        .brand-poster-footer {
          padding: 16px 40px;
          border-top: 1px solid #f3f4f6;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.68rem;
          font-weight: 700;
          color: #6b7280;
          letter-spacing: 1.5px;
        }

        .brand-footer-divider {
          flex: 1;
          height: 1px;
          background-color: #e5e7eb;
          margin: 0 20px;
        }

        .login-card {
          background: rgba(255, 255, 255, 0.98);
          backdrop-filter: blur(20px);
          border-radius: 24px;
          padding: 40px 36px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.2);
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .access-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 14px;
          border-radius: 20px;
          background-color: #e0f2fe;
          color: #0369a1;
          font-size: 0.75rem;
          font-weight: 700;
          margin-bottom: 12px;
          letter-spacing: 0.5px;
        }

        .login-heading {
          font-size: 1.8rem;
          font-weight: 800;
          color: #0f172a;
          margin: 0;
          letter-spacing: -0.5px;
        }

        .login-subheading {
          font-size: 0.88rem;
          color: #64748b;
          margin: 6px 0 0 0;
        }

        .error-alert {
          background: #fef2f2;
          border: 1px solid #fecaca;
          border-radius: 12px;
          padding: 12px 16px;
          margin-bottom: 20px;
          font-size: 0.85rem;
          color: #dc2626;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .input-label {
          font-size: 0.82rem;
          font-weight: 700;
          color: #334155;
          display: block;
          margin-bottom: 6px;
        }

        .form-input {
          width: 100%;
          padding: 12px 14px 12px 40px;
          border-radius: 12px;
          border: 1.5px solid #cbd5e1;
          font-size: 0.92rem;
          outline: none;
          background-color: #f8fafc;
          color: #0f172a;
          box-sizing: border-box;
          transition: all 0.2s;
          min-height: 46px;
        }

        .form-input:focus {
          border-color: #0284c7;
          background-color: #ffffff;
        }

        .password-input {
          padding: 12px 40px 12px 40px;
        }

        .input-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
          font-size: 1.1rem;
          pointer-events: none;
        }

        .password-toggle-btn {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          cursor: pointer;
          color: #94a3b8;
          padding: 4px;
        }

        .submit-btn {
          width: 100%;
          padding: 14px;
          border-radius: 12px;
          color: #ffffff;
          border: none;
          font-size: 1rem;
          font-weight: 700;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 48px;
        }

        .spinner-icon {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255,255,255,0.4);
          border-top-color: #fff;
          border-radius: 50%;
          display: inline-block;
          animation: spin 0.7s linear infinite;
        }

        .demo-divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 28px 0 16px;
        }

        .divider-line {
          flex: 1;
          height: 1px;
          background: #e2e8f0;
        }

        .divider-text {
          font-size: 0.74rem;
          font-weight: 700;
          color: #94a3b8;
          letter-spacing: 0.5px;
          text-transform: uppercase;
        }

        .demo-accounts-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 8px;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* 📱 MOBILE & TABLET BREAKPOINTS */
        @media (max-width: 991px) {
          .login-container {
            padding: 16px 12px;
          }

          .login-grid {
            grid-template-columns: 1fr;
            gap: 20px;
          }

          .brand-poster-header {
            padding: 24px 20px 16px;
          }

          .brand-title {
            font-size: 2.2rem;
          }

          .brand-subtitle {
            font-size: 1.05rem;
          }

          .brand-tagline-right {
            display: none;
          }

          .satellite-visual-container {
            height: 200px;
          }

          .brand-poster-content {
            padding: 0 20px 24px;
          }

          .platform-description {
            font-size: 0.95rem;
            max-width: 100%;
            margin-bottom: 20px;
          }

          .pillars-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 16px;
          }

          .pillar-border-right {
            border-right: none;
          }

          .pillar-item {
            background: #f8fafc;
            padding: 12px 8px;
            border-radius: 12px;
            border: 1px solid #f1f5f9;
          }

          .brand-poster-footer {
            padding: 14px 20px;
            flex-direction: column;
            gap: 6px;
            text-align: center;
          }

          .brand-footer-divider {
            display: none;
          }

          .login-card {
            padding: 28px 20px;
            border-radius: 20px;
          }

          .login-heading {
            font-size: 1.5rem;
          }
        }

        @media (max-width: 480px) {
          .demo-accounts-grid {
            grid-template-columns: 1fr;
          }

          .pillars-grid {
            grid-template-columns: 1fr;
            gap: 10px;
          }
        }
      `}</style>
    </div>
  );
}
