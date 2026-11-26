import { useEffect, useState } from 'react';
import {
  Bell,
  CalendarClock,
  Coins,
  FileText,
  Gavel,
  LayoutDashboard,
  LogOut,
  Package,
  Settings as SettingsIcon,
  Tag,
} from 'lucide-react';
import { apiRequest, clearStoredTokens, getStoredTokens } from './api';
import LoginScreen from './components/LoginScreen';
import DashboardPage from './pages/DashboardPage';
import ListingsPage from './pages/ListingsPage';
import UpcomingPage from './pages/UpcomingPage';
import OrdersPage from './pages/OrdersPage';
import BidPacksPage from './pages/BidPacksPage';
import NotificationsPage from './pages/NotificationsPage';
import SettingsPage from './pages/SettingsPage';
import AuditLogsPage from './pages/AuditLogsPage';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'listings', label: 'Listings', icon: Tag },
  { id: 'upcoming', label: 'Upcoming', icon: CalendarClock },
  { id: 'orders', label: 'Orders', icon: Package },
  { id: 'packs', label: 'Bid Packs', icon: Coins },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
  { id: 'audit', label: 'Audit Logs', icon: FileText },
];

export default function App() {
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);
  const [tab, setTab] = useState('dashboard');

  useEffect(() => {
    async function restore() {
      const { token } = getStoredTokens();
      if (!token) {
        setChecking(false);
        return;
      }
      try {
        const me = await apiRequest('/admin/auth/me');
        setAdmin(me);
      } catch {
        clearStoredTokens();
      } finally {
        setChecking(false);
      }
    }
    restore();

    const onExpired = () => setAdmin(null);
    window.addEventListener('admin-auth-expired', onExpired);
    return () => window.removeEventListener('admin-auth-expired', onExpired);
  }, []);

  async function handleLogout() {
    try {
      await apiRequest('/admin/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    clearStoredTokens();
    setAdmin(null);
  }

  if (checking) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <span style={{ color: 'var(--muted)' }}>Loading admin session...</span>
      </div>
    );
  }

  if (!admin) {
    return <LoginScreen onSuccess={setAdmin} />;
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-badge">
            <Gavel size={18} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 15 }}>TAG Admin</div>
            <div style={{ fontSize: 11, color: 'var(--muted)' }}>{admin.role}</div>
          </div>
        </div>

        <nav className="nav-list">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-btn ${tab === item.id ? 'active' : ''}`}
                onClick={() => setTab(item.id)}
              >
                <Icon size={17} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 700 }}>{admin.name}</div>
          <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 10 }}>
            {admin.email}
          </div>
          <button
            className="btn"
            style={{ width: '100%', justifyContent: 'center' }}
            onClick={handleLogout}
          >
            <LogOut size={15} />
            Log out
          </button>
        </div>
      </aside>

      <main className="main">
        {tab === 'dashboard' && <DashboardPage onNavigate={setTab} />}
        {tab === 'listings' && <ListingsPage />}
        {tab === 'upcoming' && <UpcomingPage />}
        {tab === 'orders' && <OrdersPage />}
        {tab === 'packs' && <BidPacksPage />}
        {tab === 'notifications' && <NotificationsPage />}
        {tab === 'settings' && <SettingsPage admin={admin} />}
        {tab === 'audit' && <AuditLogsPage />}
      </main>
    </div>
  );
}
