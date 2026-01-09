import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  ShoppingCart,
  Calendar,
  BarChart3,
  Settings,
  Menu,
  X,
  LogOut,
  Building2,
  CreditCard,
  TrendingUp,
  UserCheck,
  ShieldCheck,
  Bell,
  Clock,
  DollarSign
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const location = useLocation();

  const navigation = [
    {
      name: 'Tableau de bord',
      href: '/dashboard',
      icon: LayoutDashboard,
      current: location.pathname === '/dashboard',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      name: 'Clients',
      href: '/clients',
      icon: Users,
      current: location.pathname === '/clients',
      color: 'from-green-500 to-emerald-500'
    },
    {
      name: 'Sessions',
      href: '/sessions',
      icon: Calendar,
      current: location.pathname === '/sessions',
      color: 'from-purple-500 to-pink-500'
    },
    {
      name: 'Produits',
      href: '/products',
      icon: ShoppingCart,
      current: location.pathname === '/products',
      color: 'from-orange-500 to-red-500'
    },
    {
      name: 'Statistiques',
      href: '/statistics',
      icon: BarChart3,
      current: location.pathname === '/statistics',
      color: 'from-indigo-500 to-purple-500'
    },
    {
      name: 'Caisse',
      href: '/cashier',
      icon: CreditCard,
      current: location.pathname === '/cashier',
      color: 'from-yellow-500 to-orange-500'
    },
    {
      name: 'Présences',
      href: '/attendance',
      icon: UserCheck,
      current: location.pathname === '/attendance',
      color: 'from-teal-500 to-blue-500'
    },
    {
      name: 'Paramètres',
      href: '/settings',
      icon: Settings,
      current: location.pathname === '/settings',
      color: 'from-gray-500 to-slate-500'
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    toast.success('Déconnexion réussie');
    window.location.href = '/login';
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-72 bg-gradient-to-b from-slate-900 to-slate-800 border-r border-slate-700/50 transform transition-transform duration-300 ease-in-out shadow-2xl ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:translate-x-0 lg:static lg:inset-0`}>
        
        {/* Sidebar Header */}
        <div className="flex items-center justify-between h-20 px-6 border-b border-slate-700/50 bg-gradient-to-r from-slate-900 to-slate-800">
          <div className="flex items-center space-x-4">
            <div className="h-12 w-12 bg-gradient-to-br from-primary-500 via-text-accent to-primary-600 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-500/25">
              <Building2 className="h-7 w-7 text-white drop-shadow-lg" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                Loft Work Lounge
              </h1>
              <p className="text-xs text-slate-400 font-medium">Plateforme de gestion professionnelle</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-2 rounded-xl hover:bg-slate-700/50 transition-all duration-200 border border-slate-600/50"
          >
            <X className="h-5 w-5 text-slate-400 hover:text-white" />
          </button>
        </div>

        {/* Time & Date */}
        <div className="px-6 py-4 border-b border-slate-700/50">
          <div className="text-center space-y-1">
            <div className="text-2xl font-mono font-bold text-white tracking-wider">
              {formatTime(currentTime)}
            </div>
            <div className="text-xs text-slate-400 capitalize">
              {formatDate(currentTime)}
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="mt-4 px-4 space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`group flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-300 ease-out transform hover:scale-105 ${
                  item.current
                    ? 'bg-gradient-to-r from-slate-700/80 to-slate-600/80 border border-slate-500/50 shadow-lg shadow-slate-900/50'
                    : 'text-slate-300 hover:text-white hover:bg-gradient-to-r hover:from-slate-700/60 hover:to-slate-600/60 border border-transparent'
                }`}
              >
                <div className={`p-2 rounded-lg mr-3 transition-all duration-300 ${
                  item.current
                    ? 'bg-gradient-to-r from-primary-500 to-text-accent shadow-lg shadow-primary-500/50'
                    : 'bg-slate-700/50 group-hover:bg-gradient-to-r group-hover:from-primary-500/80 group-hover:to-text-accent/80'
                }`}>
                  <Icon className={`h-5 w-5 ${
                    item.current ? 'text-white' : 'text-slate-300 group-hover:text-white'
                  }`} />
                </div>
                <span className="relative">
                  {item.name}
                  {item.current && (
                    <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-gradient-to-r from-primary-500 to-text-accent rounded-full"></span>
                  )}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* User Info & Actions */}
        <div className="absolute bottom-0 left-0 right-0 border-t border-slate-700/50 bg-gradient-to-t from-slate-800/80 to-transparent p-6">
          <div className="space-y-4">
            {/* User Info */}
            <div className="flex items-center space-x-3 p-3 bg-slate-700/50 rounded-xl border border-slate-600/30">
              <div className="h-10 w-10 bg-gradient-to-r from-primary-500 to-text-accent rounded-full flex items-center justify-center">
                <UserCheck className="h-5 w-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">
                  {JSON.parse(localStorage.getItem('user') || '{}')?.name || 'Administrateur'}
                </p>
                <p className="text-xs text-slate-400">Administrateur système</p>
              </div>
              <div className="flex space-x-2">
                <div className="h-2 w-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-xs text-slate-400">Actif</span>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-3">
              <button className="flex items-center space-x-2 p-3 bg-gradient-to-r from-slate-700/60 to-slate-600/60 rounded-lg border border-slate-600/40 hover:from-primary-500/20 hover:to-text-accent/20 transition-all duration-300 hover:shadow-lg hover:shadow-primary-500/20">
                <Bell className="h-4 w-4 text-slate-300" />
                <span className="text-xs text-slate-300 font-medium">Notifications</span>
              </button>
              <button className="flex items-center space-x-2 p-3 bg-gradient-to-r from-slate-700/60 to-slate-600/60 rounded-lg border border-slate-600/40 hover:from-green-500/20 hover:to-emerald-500/20 transition-all duration-300 hover:shadow-lg hover:shadow-green-500/20">
                <Clock className="h-4 w-4 text-slate-300" />
                <span className="text-xs text-slate-300 font-medium">Historique</span>
              </button>
            </div>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="w-full flex items-center space-x-3 p-3 bg-gradient-to-r from-red-600/20 to-red-500/20 rounded-xl border border-red-500/30 hover:from-red-600/40 hover:to-red-500/40 transition-all duration-300 hover:shadow-lg hover:shadow-red-500/30 group"
            >
              <div className="h-8 w-8 bg-red-500/20 rounded-lg flex items-center justify-center group-hover:bg-red-500/40 transition-colors">
                <LogOut className="h-4 w-4 text-red-400" />
              </div>
              <span className="text-sm font-medium text-red-300 group-hover:text-red-200">Se déconnecter</span>
              <div className="ml-auto p-1 bg-red-500/20 rounded-lg">
                <ShieldCheck className="h-3 w-3 text-red-400" />
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className={`transition-all duration-500 ease-in-out ${
        sidebarOpen ? 'lg:ml-72' : 'lg:ml-72'
      }`}>
        {/* Header */}
        <header className="bg-gradient-to-r from-slate-900 to-slate-800 border-b border-slate-700/50 sticky top-0 z-40 shadow-xl">
          <div className="flex items-center justify-between h-20 px-8">
            <div className="flex items-center space-x-6">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-3 rounded-xl hover:bg-slate-700/50 transition-all duration-300 border border-slate-600/30 group lg:hidden"
              >
                <Menu className={`h-6 w-6 text-slate-300 group-hover:text-white transition-colors ${
                  sidebarOpen ? 'rotate-180' : ''
                }`} />
              </button>
              
              <div className="relative">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                  {navigation.find(item => item.current)?.name || 'Tableau de bord'}
                </h2>
                <div className="absolute -bottom-1 left-0 w-16 h-1 bg-gradient-to-r from-primary-500 to-text-accent rounded-full"></div>
              </div>

              {/* Breadcrumb */}
              <div className="hidden md:flex items-center space-x-2 text-sm text-slate-400">
                <span>Accueil</span>
                <span>›</span>
                <span className="text-white font-medium">
                  {navigation.find(item => item.current)?.name || 'Tableau de bord'}
                </span>
              </div>
            </div>
            
            <div className="flex items-center space-x-6">
              {/* Quick Stats */}
              <div className="hidden lg:flex items-center space-x-4 bg-slate-800/50 px-4 py-2 rounded-xl border border-slate-600/30">
                <div className="flex items-center space-x-2 text-xs text-slate-300">
                  <DollarSign className="h-4 w-4 text-green-400" />
                  <span>CA Aujourd'hui</span>
                  <span className="font-bold text-white">1,250.50 MAD</span>
                </div>
                <div className="w-px h-6 bg-slate-600/50"></div>
                <div className="flex items-center space-x-2 text-xs text-slate-300">
                  <TrendingUp className="h-4 w-4 text-blue-400" />
                  <span>Sessions Actives</span>
                  <span className="font-bold text-white">8</span>
                </div>
              </div>

              {/* User Welcome */}
              <div className="flex items-center space-x-3 bg-slate-800/50 px-4 py-2 rounded-xl border border-slate-600/30">
                <div className="h-8 w-8 bg-gradient-to-r from-primary-500 to-text-accent rounded-full flex items-center justify-center">
                  <UserCheck className="h-4 w-4 text-white" />
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-white">
                    {JSON.parse(localStorage.getItem('user') || '{}')?.name || 'Administrateur'}
                  </p>
                  <p className="text-xs text-slate-400">Session sécurisée</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-8 min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;