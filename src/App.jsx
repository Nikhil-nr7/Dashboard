import { useState, useEffect } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { Bell, Search, Zap, CheckCircle2, ShieldAlert } from 'lucide-react';
import Sidebar from './components/layout/Sidebar';
import Dashboard from './pages/Dashboard';
import Orders from './pages/Orders';
import Users from './pages/Users';
import Products from './pages/Products';
import Destinations from './pages/Destinations';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import EmptyState from './components/ui/EmptyState';

function TopHeader() {
  const [time, setTime] = useState(new Date().toLocaleTimeString());
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="app-topbar">
      {/* Status indicator */}
      <div className="topbar-status">
        <span className="status-dot green animate-pulse" />
        <span className="topbar-status-text">Supabase Live Connection</span>
      </div>

      {/* Right controls */}
      <div className="topbar-right">
        <span className="topbar-clock">{time}</span>

        {/* Notifications */}
        <div style={{ position: 'relative' }}>
          <button
            className="topbar-icon-btn"
            onClick={() => setNotifOpen(!notifOpen)}
            aria-label="Notifications"
          >
            <Bell size={18} />
            <span className="notif-badge" />
          </button>

          {notifOpen && (
            <div className="notif-dropdown animate-scale-in">
              <div className="notif-dropdown-header">
                <h4>System Notifications</h4>
                <span className="badge badge-indigo">2 New</span>
              </div>
              <div className="notif-item">
                <CheckCircle2 size={16} style={{ color: 'var(--accent-emerald)', flexShrink: 0 }} />
                <div>
                  <div className="notif-title">Database Sync Active</div>
                  <div className="notif-sub">Supabase real-time subscriptions online</div>
                </div>
              </div>
              <div className="notif-item">
                <Zap size={16} style={{ color: 'var(--accent-amber)', flexShrink: 0 }} />
                <div>
                  <div className="notif-title">Catalog Updated</div>
                  <div className="notif-sub">Global eSIM destinations catalog synced</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Pill */}
        <div className="topbar-user">
          <div className="topbar-avatar">A</div>
          <span className="topbar-username">Admin</span>
        </div>
      </div>
    </header>
  );
}

function NotFound() {
  return (
    <div className="page-content">
      <EmptyState
        title="404 - Page Not Found"
        description="The dashboard route you requested does not exist."
      />
      <div style={{ textAlign: 'center', marginTop: 16 }}>
        <Link to="/" className="badge badge-indigo" style={{ padding: '8px 16px', fontSize: 'var(--font-sm)' }}>
          Return to Overview
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="app-main">
        <TopHeader />
        <main>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/users" element={<Users />} />
            <Route path="/products" element={<Products />} />
            <Route path="/destinations" element={<Destinations />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
