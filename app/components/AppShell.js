'use client';

import TopNav from './TopNav';

/**
 * AppShell — Full-width public layout without sidebar.
 * TopNav provides primary branding and breadcrumb / back-to-hub routing.
 */
export default function AppShell({ children }) {
  return (
    <div className="app-layout">
      <div className="main-content">
        <TopNav />
        <main className="page-content" style={{ maxWidth: '1440px', margin: '0 auto', width: '100%' }}>
          {children}
        </main>
      </div>
    </div>
  );
}
