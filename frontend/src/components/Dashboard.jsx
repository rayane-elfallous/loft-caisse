import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  BarChart3,
  Users,
  Calendar,
  ShoppingCart,
  TrendingUp,
  DollarSign,
  Activity,
  Clock,
  Star,
  TrendingDown,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  PlusCircle,
  CreditCard,
  Users2,
  Coffee,
  Target,
  Zap,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  DollarSign as DollarSignIcon,
  PieChart,
  LineChart,
  Gauge,
  TrendingUp as ChartTrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Users as UsersIcon,
  ShoppingBag,
  Calendar as CalendarIcon,
  Settings as SettingsIcon,
  Bell,
  MessageSquare,
  Eye,
  EyeOff,
  Wifi,
  WifiOff,
  Clock as ClockIcon,
  MapPin,
  AlertTriangle
} from 'lucide-react';
import styles from '../styles/DesignSystem.module.css';
import { offlineManager } from '../utils/offlineManager';

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalRevenue: 1250.50,
    totalSessions: 24,
    activeSessions: 8,
    totalSales: 156,
    avgTicket: 8.02,
    occupancyRate: 65,
    newClients: 3,
    pendingPayments: 150.00
  });

  const [showRealTime, setShowRealTime] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [openingStatus, setOpeningStatus] = useState(offlineManager.getOpeningStatus());

  useEffect(() => {
    // Gestion de la connexion
    const handleConnectionChange = (event) => {
      setIsOnline(event.detail.isOnline);
      if (event.detail.isOnline) {
        toast.success('Connexion internet rétablie');
      } else {
        toast.error('Mode hors-ligne activé');
      }
    };

    window.addEventListener('connectionStatusChange', handleConnectionChange);

    // Gestion des données en cache
    const handleCachedData = (event) => {
      const { key, data } = event.detail;
      console.log(`Données en cache chargées: ${key}`, data);
    };

    window.addEventListener('cachedDataLoaded', handleCachedData);

    // Timer pour les mises à jour toutes les 1 minute
    const refreshTimer = offlineManager.startAutoRefresh(() => {
      // Rafraîchir les données
      refreshData();
    });

    // Timer pour la vérification des horaires
    const timeTimer = setInterval(() => {
      setCurrentTime(new Date());
      setOpeningStatus(offlineManager.getOpeningStatus());
      
      if (showRealTime) {
        // Simuler des mises à jour en temps réel
        setStats(prev => ({
          ...prev,
          activeSessions: Math.floor(Math.random() * 15) + 5,
          totalRevenue: prev.totalRevenue + Math.random() * 10,
          totalSales: prev.totalSales + Math.floor(Math.random() * 3)
        }));
      }
    }, 60000); // 1 minute

    return () => {
      window.removeEventListener('connectionStatusChange', handleConnectionChange);
      window.removeEventListener('cachedDataLoaded', handleCachedData);
      clearInterval(timeTimer);
      refreshTimer();
    };
  }, [showRealTime]);

  const refreshData = async () => {
    try {
      // Rafraîchir les données depuis le serveur ou le cache
      const cachedData = await offlineManager.getCachedData('dashboard_stats');
      if (cachedData) {
        setStats(cachedData);
      }
    } catch (error) {
      console.error('Erreur lors du rafraîchissement des données:', error);
    }
  };

  const recentActivity = [
    { id: 1, type: 'session', name: 'Session de travail complet', time: '10:30', amount: 15.00, status: 'completed' },
    { id: 2, type: 'product', name: 'Café Latte', time: '10:15', amount: 4.00, status: 'completed' },
    { id: 3, type: 'session', name: 'Session demi-journée', time: '09:45', amount: 12.50, status: 'completed' },
    { id: 4, type: 'product', name: 'Croissant au beurre', time: '09:30', amount: 2.50, status: 'completed' },
    { id: 5, type: 'payment', name: 'Paiement espèces', time: '09:00', amount: 25.00, status: 'pending' }
  ];

  const topProducts = [
    { name: 'Café Expresso', sales: 45, revenue: 180.00, growth: 12.5, icon: Coffee },
    { name: 'Eau Minérale', sales: 32, revenue: 64.00, growth: 8.2, icon: ShoppingCart },
    { name: 'Thé Vert', sales: 28, revenue: 84.00, growth: -2.1, icon: ShoppingCart },
    { name: 'Snack Salé', sales: 15, revenue: 75.00, growth: 15.8, icon: ShoppingCart },
    { name: 'Jus d\'Orange', sales: 22, revenue: 66.00, growth: 5.4, icon: ShoppingCart }
  ];

  const performanceMetrics = [
    { label: 'Taux d\'occupation', value: '65%', change: '+8.5%', icon: Gauge, color: 'from-primary-500 to-primary-600' },
    { label: 'Nouveaux clients', value: '3', change: '+2', icon: UsersIcon, color: 'from-success-500 to-success-600' },
    { label: 'Paiements en attente', value: '150.00 MAD', change: '-25.00', icon: DollarSignIcon, color: 'from-warning-500 to-warning-600' },
    { label: 'Satisfaction', value: '4.8/5', change: '+0.2', icon: Star, color: 'from-info-500 to-info-600' }
  ];

  const handleNavigate = (path) => {
    navigate(path);
  };

  const formatCurrency = (amount) => {
    return amount.toLocaleString('fr-FR', { style: 'currency', currency: 'MAD' });
  };

  const exportDashboardData = async () => {
    try {
      const data = {
        stats: [stats],
        recentActivity: recentActivity,
        topProducts: topProducts,
        performanceMetrics: performanceMetrics
      };

      const success = await offlineManager.exportToExcel(data, 'dashboard_export');
      if (success) {
        toast.success('Export Excel réussi');
      } else {
        toast.error('Erreur lors de l\'export');
      }
    } catch (error) {
      toast.error('Erreur lors de l\'export Excel');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header with Real-time Status and Connection Status */}
      <div className={`${styles.glassCard} p-8`}>
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-4 mb-2">
              <h1 className={`${styles.textH1} mb-0`}>
                Tableau de bord
              </h1>
              <div className="flex items-center space-x-2 bg-slate-700/50 px-3 py-1 rounded-full border border-slate-600/30">
                <div className={`h-2 w-2 rounded-full ${showRealTime ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`}></div>
                <span className="text-sm text-slate-300 font-medium">
                  {showRealTime ? 'Temps réel' : 'Mode démo'}
                </span>
              </div>
              {/* Status de connexion */}
              <div className={`flex items-center space-x-2 px-3 py-1 rounded-full border ${
                isOnline ? 'border-green-500/30 bg-green-500/10' : 'border-red-500/30 bg-red-500/10'
              }`}>
                {isOnline ? <Wifi className="h-4 w-4 text-green-400" /> : <WifiOff className="h-4 w-4 text-red-400" />}
                <span className="text-sm font-medium">
                  {isOnline ? 'En ligne' : 'Hors ligne'}
                </span>
              </div>
              {/* Status d'ouverture */}
              <div className={`flex items-center space-x-2 px-3 py-1 rounded-full border ${
                openingStatus.status === 'open' ? 'border-green-500/30 bg-green-500/10' : 'border-red-500/30 bg-red-500/10'
              }`}>
                <ClockIcon className="h-4 w-4" style={{ color: openingStatus.color }} />
                <span className="text-sm font-medium" style={{ color: openingStatus.color }}>
                  {openingStatus.message}
                </span>
              </div>
            </div>
            <p className={`${styles.textBody}`}>
              Aperçu complet des performances de votre espace de coworking
            </p>
          </div>
          
          <div className="flex space-x-4">
            <button
              onClick={() => setShowRealTime(!showRealTime)}
              className={`${styles.gradientButton} px-4 py-2 text-sm font-medium`}
            >
              <Zap className={`h-4 w-4 ${showRealTime ? 'text-yellow-200' : 'text-slate-200'}`} />
              <span>
                {showRealTime ? 'Désactiver' : 'Activer'} le temps réel
              </span>
            </button>
            <button
              onClick={() => handleNavigate('/sessions')}
              className={`${styles.gradientButton} px-6 py-3 font-semibold tabletButton`}
            >
              <PlusCircle className="h-5 w-5" />
              <span>Nouvelle session</span>
            </button>
            <button
              onClick={exportDashboardData}
              className={`${styles.gradientButton} px-4 py-2 text-sm font-medium`}
            >
              <Bell className="h-4 w-4" />
              <span>Export Excel</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Stats Grid - Optimisé pour tablette */}
      <div className={`${styles.gridCols3} gap-6`}>
        {/* Revenue Card */}
        <div className={`${styles.glassCard} p-6 group tabletButton`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`${styles.textMuted} font-medium`}>Revenu total</p>
              <p className={`${styles.textH2} mt-2`}>
                {formatCurrency(stats.totalRevenue)}
              </p>
              <div className="flex items-center space-x-2 mt-2">
                <TrendingUpIcon className="h-4 w-4 text-success-500" />
                <span className="text-sm text-success-500 font-medium">+12.5% vs hier</span>
              </div>
            </div>
            <div className="h-16 w-16 bg-gradient-to-r from-success-500/20 to-success-600/20 rounded-xl flex items-center justify-center group-hover:from-success-500/40 group-hover:to-success-600/40 transition-colors">
              <DollarSign className="h-8 w-8 text-success-500" />
            </div>
          </div>
        </div>

        {/* Active Sessions */}
        <div className={`${styles.glassCard} p-6 group tabletButton`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`${styles.textMuted} font-medium`}>Sessions actives</p>
              <p className={`${styles.textH2} mt-2 group-hover:text-blue-300 transition-colors`}>
                {stats.activeSessions}
              </p>
              <div className="flex items-center space-x-2 mt-2">
                <Clock className="h-4 w-4 text-blue-400" />
                <span className="text-sm text-slate-400">sur {stats.totalSessions} aujourd'hui</span>
              </div>
            </div>
            <div className="h-16 w-16 bg-gradient-to-r from-primary-500/20 to-primary-600/20 rounded-xl flex items-center justify-center group-hover:from-primary-500/40 group-hover:to-primary-600/40 transition-colors">
              <Activity className="h-8 w-8 text-primary-500" />
            </div>
          </div>
        </div>

        {/* Sales */}
        <div className={`${styles.glassCard} p-6 group tabletButton`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`${styles.textMuted} font-medium`}>Ventes totales</p>
              <p className={`${styles.textH2} mt-2`}>
                {stats.totalSales}
              </p>
              <div className="flex items-center space-x-2 mt-2">
                <TrendingUpIcon className="h-4 w-4 text-success-500" />
                <span className="text-sm text-success-500 font-medium">+8.2% vs hier</span>
              </div>
            </div>
            <div className="h-16 w-16 bg-gradient-to-r from-success-500/20 to-success-600/20 rounded-xl flex items-center justify-center group-hover:from-success-500/40 group-hover:to-success-600/40 transition-colors">
              <ShoppingBag className="h-8 w-8 text-success-500" />
            </div>
          </div>
        </div>

        {/* Average Ticket */}
        <div className={`${styles.glassCard} p-6 group tabletButton`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`${styles.textMuted} font-medium`}>Ticket moyen</p>
              <p className={`${styles.textH2} mt-2`}>
                {formatCurrency(stats.avgTicket)}
              </p>
              <div className="flex items-center space-x-2 mt-2">
                <TrendingDownIcon className="h-4 w-4 text-warning-500" />
                <span className="text-sm text-warning-500 font-medium">-2.1% vs hier</span>
              </div>
            </div>
            <div className="h-16 w-16 bg-gradient-to-r from-info-500/20 to-info-600/20 rounded-xl flex items-center justify-center group-hover:from-info-500/40 group-hover:to-info-600/40 transition-colors">
              <Star className="h-8 w-8 text-info-500" />
            </div>
          </div>
        </div>

        {/* Occupancy Rate */}
        <div className={`${styles.glassCard} p-6 group tabletButton`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`${styles.textMuted} font-medium`}>Taux d'occupation</p>
              <p className={`${styles.textH2} mt-2`}>
                {stats.occupancyRate}%
              </p>
              <div className="flex items-center space-x-2 mt-2">
                <ArrowUpRight className="h-4 w-4 text-success-500" />
                <span className="text-sm text-success-500 font-medium">+8.5% vs hier</span>
              </div>
            </div>
            <div className="h-16 w-16 bg-gradient-to-r from-primary-500/20 to-primary-600/20 rounded-xl flex items-center justify-center group-hover:from-primary-500/40 group-hover:to-primary-600/40 transition-colors">
              <Gauge className="h-8 w-8 text-primary-500" />
            </div>
          </div>
        </div>

        {/* New Clients */}
        <div className={`${styles.glassCard} p-6 group tabletButton`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`${styles.textMuted} font-medium`}>Nouveaux clients</p>
              <p className={`${styles.textH2} mt-2`}>
                {stats.newClients}
              </p>
              <div className="flex items-center space-x-2 mt-2">
                <Users2 className="h-4 w-4 text-success-500" />
                <span className="text-sm text-success-500 font-medium">+2 aujourd'hui</span>
              </div>
            </div>
            <div className="h-16 w-16 bg-gradient-to-r from-success-500/20 to-success-600/20 rounded-xl flex items-center justify-center group-hover:from-success-500/40 group-hover:to-success-600/40 transition-colors">
              <UsersIcon className="h-8 w-8 text-success-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Charts & Analytics */}
        <div className="lg:col-span-2 space-y-8">
          {/* Performance Metrics */}
          <div className="grid grid-cols-2 gap-4">
            {performanceMetrics.map((metric, index) => (
              <div key={index} className={`${styles.glassCard} p-6 group tabletButton`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className={`${styles.textMuted} font-medium`}>{metric.label}</p>
                    <p className={`${styles.textH2} mt-2`}>{metric.value}</p>
                    <div className="flex items-center space-x-2 mt-2">
                      <span className={`${styles.textMuted}`}>{metric.change}</span>
                    </div>
                  </div>
                  <div className={`h-12 w-12 bg-gradient-to-r ${metric.color} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <metric.icon className="h-6 w-6 text-white" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Revenue Chart */}
            <div className={`${styles.glassCard} p-6`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className={`${styles.textH3}`}>Revenus mensuels</h3>
                <div className="flex items-center space-x-2">
                  <div className="h-3 w-3 bg-gradient-to-r from-primary-500 to-primary-600 rounded-full"></div>
                  <span className={`${styles.textMuted}`}>CA</span>
                </div>
              </div>
              <div className="h-48 bg-gradient-to-t from-slate-800/50 to-transparent rounded-lg border border-slate-600/30 flex items-end justify-around p-4">
                {[40, 60, 30, 80, 50, 70, 90, 60, 85, 75, 95, 80].map((height, index) => (
                  <div
                    key={index}
                    className="w-4 bg-gradient-to-t from-primary-500 to-primary-600 rounded-full opacity-80 hover:opacity-100 transition-all duration-300"
                    style={{ height: `${height}%` }}
                  ></div>
                ))}
              </div>
            </div>

            {/* Sessions Chart */}
            <div className={`${styles.glassCard} p-6`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className={`${styles.textH3}`}>Sessions par jour</h3>
                <div className="flex items-center space-x-2">
                  <div className="h-3 w-3 bg-gradient-to-r from-primary-500 to-primary-600 rounded-full"></div>
                  <span className={`${styles.textMuted}`}>Sessions</span>
                </div>
              </div>
              <div className="h-48 bg-gradient-to-t from-slate-800/50 to-transparent rounded-lg border border-slate-600/30 flex items-end justify-around p-4">
                {[20, 35, 25, 45, 30, 40, 50, 35, 45, 40, 55, 45].map((height, index) => (
                  <div
                    key={index}
                    className="w-4 bg-gradient-to-t from-primary-500 to-primary-600 rounded-full opacity-80 hover:opacity-100 transition-all duration-300"
                    style={{ height: `${height}%` }}
                  ></div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className={`${styles.glassCard} p-6`}>
            <div className="flex items-center justify-between mb-6">
              <h3 className={`${styles.textH3}`}>Activité récente</h3>
              <button className={`${styles.textMuted} hover:text-white transition-colors`}>Voir tout</button>
            </div>
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg border border-slate-600/30 hover:bg-slate-800/70 transition-all duration-300 group">
                  <div className="flex items-center space-x-4">
                    <div className={`p-3 rounded-xl ${
                      activity.type === 'session'
                        ? 'bg-gradient-to-r from-primary-500/20 to-primary-600/20'
                        : activity.type === 'product'
                        ? 'bg-gradient-to-r from-success-500/20 to-success-600/20'
                        : 'bg-gradient-to-r from-warning-500/20 to-warning-600/20'
                    }`}>
                      {activity.type === 'session' ? (
                        <CalendarIcon className="h-5 w-5 text-primary-500" />
                      ) : activity.type === 'product' ? (
                        <Coffee className="h-5 w-5 text-success-500" />
                      ) : (
                        <CreditCard className="h-5 w-5 text-warning-500" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-white">{activity.name}</p>
                      <p className={`${styles.textMuted}`}>{activity.time}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-white">
                      {formatCurrency(activity.amount)}
                    </p>
                    <div className="flex items-center space-x-2 mt-1">
                      {activity.status === 'completed' ? (
                        <CheckCircle className="h-4 w-4 text-success-500" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-warning-500" />
                      )}
                      <span className={`text-xs font-medium ${
                        activity.status === 'completed' ? 'text-success-500' : 'text-warning-500'
                      }`}>
                        {activity.status === 'completed' ? 'Terminé' : 'En cours'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column - Sidebar Content */}
        <div className="space-y-8">
          {/* Top Products */}
          <div className={`${styles.glassCard} p-6`}>
            <div className="flex items-center justify-between mb-6">
              <h3 className={`${styles.textH3}`}>Produits populaires</h3>
              <button className={`${styles.textMuted} hover:text-white transition-colors`}>Voir tout</button>
            </div>
            <div className="space-y-4">
              {topProducts.map((product, index) => (
                <div key={product.name} className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg border border-slate-600/30 hover:bg-slate-800/70 transition-all duration-300 group">
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 bg-gradient-to-br from-text-accent to-primary-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <product.icon className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="font-medium text-white">{product.name}</p>
                      <p className={`${styles.textMuted}`}>{product.sales} ventes</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-white">
                      {formatCurrency(product.revenue)}
                    </p>
                    <div className="flex items-center space-x-1 mt-1">
                      <span className={`text-xs font-medium ${
                        product.growth >= 0 ? 'text-success-500' : 'text-error-500'
                      }`}>
                        {product.growth >= 0 ? '+' : ''}{product.growth}%
                      </span>
                      {product.growth >= 0 ? (
                        <ArrowUpRight className="h-3 w-3 text-success-500" />
                      ) : (
                        <ArrowDownRight className="h-3 w-3 text-error-500" />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions - Optimisés pour tablette */}
          <div className={`${styles.glassCard} p-6`}>
            <h3 className={`${styles.textH3} mb-6`}>Actions rapides</h3>
            <div className="space-y-4">
              <button
                onClick={() => handleNavigate('/clients')}
                className="w-full flex items-center space-x-4 p-4 bg-slate-800/50 rounded-lg border border-slate-600/30 hover:bg-slate-800/70 transition-all duration-300 group tabletButton"
              >
                <div className="h-12 w-12 bg-gradient-to-r from-success-500/20 to-success-600/20 rounded-xl flex items-center justify-center group-hover:from-success-500/40 group-hover:to-success-600/40 transition-colors">
                  <Users className="h-6 w-6 text-success-500" />
                </div>
                <div className="text-left flex-1">
                  <p className="font-medium text-white">Gérer les clients</p>
                  <p className={`${styles.textMuted}`}>Ajouter, modifier, consulter</p>
                </div>
                <div className="h-8 w-8 bg-slate-700/50 rounded-lg flex items-center justify-center group-hover:bg-slate-600/50 transition-colors">
                  <Eye className="h-4 w-4 text-slate-300" />
                </div>
              </button>

              <button
                onClick={() => handleNavigate('/sessions')}
                className="w-full flex items-center space-x-4 p-4 bg-slate-800/50 rounded-lg border border-slate-600/30 hover:bg-slate-800/70 transition-all duration-300 group tabletButton"
              >
                <div className="h-12 w-12 bg-gradient-to-r from-primary-500/20 to-primary-600/20 rounded-xl flex items-center justify-center group-hover:from-primary-500/40 group-hover:to-primary-600/40 transition-colors">
                  <Calendar className="h-6 w-6 text-primary-500" />
                </div>
                <div className="text-left flex-1">
                  <p className="font-medium text-white">Gérer les sessions</p>
                  <p className={`${styles.textMuted}`}>Créer, modifier, suivre</p>
                </div>
                <div className="h-8 w-8 bg-slate-700/50 rounded-lg flex items-center justify-center group-hover:bg-slate-600/50 transition-colors">
                  <PlusCircle className="h-4 w-4 text-slate-300" />
                </div>
              </button>

              <button
                onClick={() => handleNavigate('/products')}
                className="w-full flex items-center space-x-4 p-4 bg-slate-800/50 rounded-lg border border-slate-600/30 hover:bg-slate-800/70 transition-all duration-300 group tabletButton"
              >
                <div className="h-12 w-12 bg-gradient-to-r from-warning-500/20 to-warning-600/20 rounded-xl flex items-center justify-center group-hover:from-warning-500/40 group-hover:to-warning-600/40 transition-colors">
                  <ShoppingCart className="h-6 w-6 text-warning-500" />
                </div>
                <div className="text-left flex-1">
                  <p className="font-medium text-white">Gérer le stock</p>
                  <p className={`${styles.textMuted}`}>Produits, inventaire, ventes</p>
                </div>
                <div className="h-8 w-8 bg-slate-700/50 rounded-lg flex items-center justify-center group-hover:bg-slate-600/50 transition-colors">
                  <BarChart3 className="h-4 w-4 text-slate-300" />
                </div>
              </button>

              <button
                onClick={() => handleNavigate('/statistics')}
                className="w-full flex items-center space-x-4 p-4 bg-slate-800/50 rounded-lg border border-slate-600/30 hover:bg-slate-800/70 transition-all duration-300 group tabletButton"
              >
                <div className="h-12 w-12 bg-gradient-to-r from-info-500/20 to-info-600/20 rounded-xl flex items-center justify-center group-hover:from-info-500/40 group-hover:to-info-600/40 transition-colors">
                  <BarChart3 className="h-6 w-6 text-info-500" />
                </div>
                <div className="text-left flex-1">
                  <p className="font-medium text-white">Statistiques détaillées</p>
                  <p className={`${styles.textMuted}`}>Analyses, rapports, prévisions</p>
                </div>
                <div className="h-8 w-8 bg-slate-700/50 rounded-lg flex items-center justify-center group-hover:bg-slate-600/50 transition-colors">
                  <PieChart className="h-4 w-4 text-slate-300" />
                </div>
              </button>

              <button
                onClick={() => handleNavigate('/settings')}
                className="w-full flex items-center space-x-4 p-4 bg-slate-800/50 rounded-lg border border-slate-600/30 hover:bg-slate-800/70 transition-all duration-300 group tabletButton"
              >
                <div className="h-12 w-12 bg-gradient-to-r from-gray-500/20 to-slate-500/20 rounded-xl flex items-center justify-center group-hover:from-gray-500/40 group-hover:to-slate-500/40 transition-colors">
                  <SettingsIcon className="h-6 w-6 text-gray-400" />
                </div>
                <div className="text-left flex-1">
                  <p className="font-medium text-white">Paramètres système</p>
                  <p className={`${styles.textMuted}`}>Configuration, sécurité, options</p>
                </div>
                <div className="h-8 w-8 bg-slate-700/50 rounded-lg flex items-center justify-center group-hover:bg-slate-600/50 transition-colors">
                  <ShieldCheck className="h-4 w-4 text-slate-300" />
                </div>
              </button>
            </div>
          </div>

          {/* Notifications */}
          <div className={`${styles.glassCard} p-6`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className={`${styles.textH3}`}>Notifications</h3>
              <button className={`${styles.textMuted} hover:text-white transition-colors`}>Tout marquer lu</button>
            </div>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 p-3 bg-slate-800/50 rounded-lg border border-slate-600/30">
                <div className="h-8 w-8 bg-gradient-to-r from-success-500/20 to-success-600/20 rounded-full flex items-center justify-center">
                  <CheckCircle className="h-4 w-4 text-success-500" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-white">Nouveau client enregistré</p>
                  <p className={`${styles.textMuted}`}>Aujourd'hui à 10:30</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-slate-800/50 rounded-lg border border-slate-600/30">
                <div className="h-8 w-8 bg-gradient-to-r from-warning-500/20 to-warning-600/20 rounded-full flex items-center justify-center">
                  <AlertCircle className="h-4 w-4 text-warning-500" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-white">Paiement en attente</p>
                  <p className={`${styles.textMuted}`}>150.00 MAD</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-slate-800/50 rounded-lg border border-slate-600/30">
                <div className="h-8 w-8 bg-gradient-to-r from-primary-500/20 to-primary-600/20 rounded-full flex items-center justify-center">
                  <Bell className="h-4 w-4 text-primary-500" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-white">Rappel: Inventaire</p>
                  <p className={`${styles.textMuted}`}>Demain à 09:00</p>
                </div>
              </div>
            </div>
          </div>

          {/* Hors-ligne Status */}
          {!isOnline && (
            <div className={`${styles.glassCard} p-6 border-l-4 border-warning-500`}>
              <div className="flex items-center space-x-3">
                <AlertTriangle className="h-6 w-6 text-warning-500" />
                <div>
                  <h4 className="font-semibold text-white">Mode hors-ligne activé</h4>
                  <p className={`${styles.textMuted}`}>Certaines fonctionnalités peuvent être limitées</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;