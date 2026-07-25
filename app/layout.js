import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './globals.css';
import Sidebar from './components/Sidebar';
import TopNav from './components/TopNav';
import BootstrapClient from './components/BootstrapClient';
import { AuthProvider } from './lib/AuthContext';
import AuthGuard from './components/AuthGuard';
import AppShell from './components/AppShell';

export const metadata = {
  title: 'AgriConnect — Unified Farmer & Agri-Advisory Platform',
  description: 'A farmer-centric digital platform for identity, crop history, produce tracking, and climate intelligence across Bihar & Karnataka.',
  keywords: 'farmer, FPO, agriculture, crop, produce, weather, advisory, Bihar, Karnataka',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <BootstrapClient />
        <AuthProvider>
          <AuthGuard>
            <AppShell>
              {children}
            </AppShell>
          </AuthGuard>
        </AuthProvider>
      </body>
    </html>
  );
}
