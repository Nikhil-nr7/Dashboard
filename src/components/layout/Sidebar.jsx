import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, ShoppingCart, Users, Package, Globe,
  BarChart3, Settings, Menu, X, Zap
} from 'lucide-react';
import './Sidebar.css';

const navItems = [
  { label: 'Overview', icon: LayoutDashboard, path: '/' },
  { label: 'Orders', icon: ShoppingCart, path: '/orders' },
  { label: 'Customers', icon: Users, path: '/users' },
  { label: 'Products', icon: Package, path: '/products' },
  { label: 'Destinations', icon: Globe, path: '/destinations' },
];

const analyticsItems = [
  { label: 'Analytics', icon: BarChart3, path: '/analytics' },
  { label: 'Settings', icon: Settings, path: '/settings' },
];

export default function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <>
      <button
        className="mobile-menu-btn"
        onClick={() => setMobileOpen(true)}
        aria-label="Open menu"
      >
        <Menu size={20} />
      </button>

      <div
        className={`sidebar-overlay ${mobileOpen ? 'visible' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
        {/* Brand */}
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon">
            <Zap size={18} />
          </div>
          <div className="sidebar-brand-text">
            <h2>eSIM Analytics</h2>
            <span>Global Commerce</span>
          </div>
          {mobileOpen && (
            <button
              style={{ marginLeft: 'auto', color: 'var(--text-secondary)' }}
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Main</div>
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <span className="sidebar-link-icon">
                <item.icon size={19} />
              </span>
              <span className="sidebar-link-text">{item.label}</span>
            </NavLink>
          ))}

          <div className="sidebar-section-label">Insights</div>
          {analyticsItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <span className="sidebar-link-icon">
                <item.icon size={19} />
              </span>
              <span className="sidebar-link-text">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="sidebar-footer">
          <div className="sidebar-footer-info">
            <div className="sidebar-avatar">A</div>
            <div className="sidebar-footer-text">
              <p>Admin</p>
              <span>admin@esim.co</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
