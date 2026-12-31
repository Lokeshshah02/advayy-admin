import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Activity,
  Bike,
  Clock,
  Command,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Package,
  RefreshCw,
  ShoppingBag,
  Store,
  Ticket,
  UserMinus,
  Users,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { CommandPaletteModal } from '../common/CommandPaletteModal';
import { ThemeToggle } from '../common/ThemeToggle';

interface Props {
  title: string;
  subtitle?: string;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard & Metrics', icon: LayoutDashboard },
  { to: '/orders', label: 'Orders (Success / Fail)', icon: ShoppingBag },
  { to: '/users', label: 'Users & Roles', icon: Users },
  { to: '/deleted-profiles', label: 'Deleted Profiles', icon: UserMinus },
  { to: '/stores', label: 'Stores Control', icon: Store },
  { to: '/products', label: 'All Products', icon: Package },
  { to: '/deliveries', label: 'Delivery Fleet', icon: Bike },
  { to: '/rider-bookings', label: 'Hourly Shifts (₹200/hr)', icon: Clock },
  { to: '/complaints', label: 'Complaints Desk', icon: Megaphone },
  { to: '/coupons-audit', label: 'Coupons & Audit Log', icon: Ticket },
  { to: '/help-shortcuts', label: 'Help & Shortcuts', icon: HelpCircle },
];

export const AdminLayout: React.FC<Props> = ({
  title,
  subtitle,
  onRefresh,
  isRefreshing,
  children,
}) => {
  const { session, logout } = useAuth();
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen(prev => !prev);
      } else if (event.key === 'Escape') {
        setPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand__badge">
            <Activity size={20} />
          </div>
          <div>
            <div className="brand__name">Advayy Command</div>
          </div>
        </div>

        <nav className="nav-list" aria-label="Admin navigation">
          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `nav-item${isActive ? ' nav-item--active' : ''}`
                }>
                <Icon size={17} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar__footer">
          <div className="endpoint-pill">
            <span className="dot dot--live" />
            <span>Production API Connected</span>
          </div>
          <div className="admin-profile">
            <div>
              <strong>{session?.name || 'Admin'}</strong>
              <span className="muted">{session?.email}</span>
            </div>
            <button
              type="button"
              onClick={logout}
              className="btn-icon"
              title="Sign Out">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <h1>{title}</h1>
            {subtitle && <p className="muted">{subtitle}</p>}
          </div>
          <div className="topbar__actions">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="btn btn--outline"
              aria-label="Open Quick Jump (Ctrl+K)">
              <Command size={14} />
              <span>Quick Jump</span>
            </button>
            <ThemeToggle />
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={isRefreshing}
                className="btn btn--outline">
                <RefreshCw size={15} className={isRefreshing ? 'spin' : undefined} />
                <span>{isRefreshing ? 'Syncing...' : 'Refresh Data'}</span>
              </button>
            )}
          </div>
        </header>

        <div className="page-body">{children}</div>
      </main>

      <CommandPaletteModal
        isOpen={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        items={NAV_ITEMS.map(({ to, label }) => ({ to, label }))}
      />
    </div>
  );
};
