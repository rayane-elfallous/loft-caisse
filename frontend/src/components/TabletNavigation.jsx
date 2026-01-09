import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  BarChart3,
  Users,
  Calendar,
  ShoppingCart,
  TrendingUp,
  Settings,
  Wifi,
  WifiOff,
  Clock as ClockIcon,
  MapPin,
  AlertTriangle
} from 'lucide-react';
import styles from '../styles/DesignSystem.module.css';
import { offlineManager } from '../utils/offlineManager';

const TabletNavigation = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const navigationItems = [
    {
      path: '/dashboard',
      icon: BarChart3,
      label: 'Tableau de bord',
      color: 'from-primary-500 to-primary-600'
    },
    {
      path: '/clients',
      icon: Users,
      label: 'Clients',
      color: 'from-success-500 to-success-600'
    },
    {
      path: '/sessions',
      icon: Calendar,
      label: 'Sessions',
      color: 'from-info-500 to-info-600'
    },
    {
      path: '/products',
      icon: ShoppingCart,
      label: 'Produits',
      color: 'from-warning-500 to-warning-600'
    },
    {
      path: '/statistics',
      icon: TrendingUp,
      label: 'Statistiques',
      color: 'from-purple-500 to-purple-600'
    },
    {
      path: '/settings',
      icon: Settings,
      label: 'Paramètres',
      color: 'from-gray-500 to-slate-600'
    }
  ];

  const isActive = (path) => location.pathname === path;

  const openingStatus = offlineManager.getOpeningStatus();

  return (
    <div className={`${styles.mobileNav} ${styles.tabletNav}`}>
      <div className="container mx-auto px-4">
        {/* Status Bar */}
        <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-600/30">
          <div className="flex items-center space-x-4">
            {/* Connection Status */}
            <div className={`flex items-center space-x-2 px-3 py-2 rounded-full border ${
              offlineManager.isOnline ? 'border-success-500/30 bg-success-500/10' : 'border-error-500/30 bg-error-500/10'
            }`}>
              {offlineManager.isOnline ? (
                <Wifi className="h-4 w-4 text-success-500" />
              ) : (
                <WifiOff className="h-4 w-4 text-error-500" />
              )}
              <span className="text-sm font-medium">
                {offlineManager.isOnline ? 'En ligne' : 'Hors ligne'}
              </span>
            </div>

            {/* Opening Status */}
            <div className={`flex items-center space-x-2 px-3 py-2 rounded-full border ${
              openingStatus.status === 'open' ? 'border-success-500/30 bg-success-500/10' : 'border-error-500/30 bg-error-500/10'
            }`}>
              <ClockIcon className="h-4 w-4" style={{ color: openingStatus.color }} />
              <span className="text-sm font-medium" style={{ color: openingStatus.color }}>
                {openingStatus.message}
              </span>
            </div>

            {/* Offline Operations Count */}
            {offlineManager.getOfflineOperations && (
              <div className="flex items-center space-x-2 px-3 py-2 rounded-full border border-warning-500/30 bg-warning-500/10">
                <AlertTriangle className="h-4 w-4 text-warning-500" />
                <span className="text-sm font-medium text-warning-500">
                  Données en attente
                </span>
              </div>
            )}
          </div>

          {/* Logo/Brand */}
          <div className="flex items-center space-x-2">
            <MapPin className="h-6 w-6 text-primary-500" />
            <span className="text-lg font-bold text-white">Loft Work Lounge</span>
          </div>
        </div>

        {/* Navigation Items */}
        <div className="flex items-center justify-center space-x-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`flex flex-col items-center space-y-2 p-4 rounded-xl transition-all duration-300 ${
                  isActive(item.path)
                    ? `bg-gradient-to-r ${item.color} text-white shadow-lg`
                    : 'bg-slate-800/50 text-slate-300 hover:bg-slate-700/50'
                } tabletButton`}
                style={{
                  minWidth: '80px',
                  minHeight: '80px'
                }}
              >
                <div className={`h-8 w-8 ${
                  isActive(item.path) ? 'text-white' : 'text-slate-400'
                }`}>
                  <Icon className="h-8 w-8" />
                </div>
                <span className="text-xs font-medium text-center">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TabletNavigation;