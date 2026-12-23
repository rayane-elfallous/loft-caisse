import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  Users,
  Calendar,
  ShoppingCart,
  CreditCard,
  TrendingUp,
  Settings,
  LogOut
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { offlineManager } from '../utils/offlineManager';

const navigationItems = [
  { path: '/dashboard', icon: BarChart3, label: 'Tableau de bord', short: 'Accueil' },
  { path: '/pos', icon: CreditCard, label: 'Caisse', short: 'Caisse' },
  { path: '/clients', icon: Users, label: 'Clients', short: 'Clients' },
  { path: '/sessions', icon: Calendar, label: 'Sessions', short: 'Sessions' },
  { path: '/products', icon: ShoppingCart, label: 'Produits', short: 'Produits' },
  { path: '/statistics', icon: TrendingUp, label: 'Statistiques', short: 'Stats' },
  { path: '/settings', icon: Settings, label: 'Paramètres', short: 'Réglages' }
];

const StatusDot = ({ ok, children }) => (
  <span className="flex items-center gap-2 text-xs text-text-muted">
    <span className={`h-2 w-2 rounded-full ${ok ? 'bg-green-400' : 'bg-red-400'}`} />
    {children}
  </span>
);

// Barre latérale sur ordinateur, barre du haut + menu du bas sur téléphone et tablette
const TabletNavigation = () => {
  const { user, logout } = useAuth();
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  const opening = offlineManager.getOpeningStatus();

  return (
    <>
      <aside className="hidden lg:flex fixed inset-y-0 left-0 z-40 w-60 flex-col bg-background-secondary border-r border-border-color">
        <div className="px-6 py-5 border-b border-border-color">
          <img src="/loft-logo.png" alt="Loft Work Lounge" className="h-12 w-auto" />
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1" aria-label="Menu principal">
          {navigationItems.map(({ path, icon: Icon, label }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary-500 text-background-primary'
                    : 'text-text-muted hover:bg-background-card hover:text-text-primary'
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-border-color space-y-3">
          <div className="flex items-center justify-between">
            <StatusDot ok={online}>{online ? 'En ligne' : 'Hors ligne'}</StatusDot>
            <StatusDot ok={opening.status === 'open'}>
              {opening.status === 'open' ? 'Ouvert' : 'Fermé'}
            </StatusDot>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-sm font-medium text-text-primary">{user?.name}</span>
            <button
              onClick={logout}
              aria-label="Se déconnecter"
              title="Se déconnecter"
              className="p-2 rounded-lg text-text-muted hover:bg-background-card hover:text-text-primary transition-colors"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      <header className="lg:hidden fixed inset-x-0 top-0 z-40 h-14 px-4 flex items-center justify-between bg-background-secondary border-b border-border-color">
        <img src="/loft-logo.png" alt="Loft Work Lounge" className="h-9 w-auto" />
        <div className="flex items-center gap-3">
          <StatusDot ok={online}>{online ? 'En ligne' : 'Hors ligne'}</StatusDot>
          <button
            onClick={logout}
            aria-label="Se déconnecter"
            className="h-11 w-11 flex items-center justify-center rounded-lg text-text-muted"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </header>

      <nav
        className="lg:hidden fixed inset-x-0 bottom-0 z-40 grid grid-cols-7 bg-background-secondary border-t border-border-color"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        aria-label="Menu principal"
      >
        {navigationItems.map(({ path, icon: Icon, label, short }) => (
          <NavLink
            key={path}
            to={path}
            aria-label={label}
            className={({ isActive }) =>
              `h-16 flex flex-col items-center justify-center gap-1 border-t-2 ${
                isActive ? 'border-primary-500 text-primary-400' : 'border-transparent text-text-muted'
              }`
            }
          >
            <Icon className="h-5 w-5" />
            <span className="text-[10px] sm:text-xs font-medium">{short}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
};

export default TabletNavigation;
