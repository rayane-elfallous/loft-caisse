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
  Download,
  FileText,
  FileSpreadsheet,
  FileCode
} from 'lucide-react';
import styles from '../styles/DesignSystem.module.css';

const Statistics = () => {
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

  const [timeRange, setTimeRange] = useState('week');
  const [chartType, setChartType] = useState('revenue');
  const [loading, setLoading] = useState(false);

  // Données factices pour les graphiques
  const mockChartData = {
    revenue: {
      labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
      data: [45, 60, 35, 80, 55, 75, 90],
      target: 500
    },
    sessions: {
      labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
      data: [12, 18, 15, 22, 19, 25, 28],
      target: 150
    },
    products: {
      labels: ['Café', 'Eau', 'Thé', 'Snack', 'Jus'],
      data: [45, 32, 28, 15, 22],
      target: 100
    }
  };

  const performanceMetrics = [
    { label: 'Croissance Mensuelle', value: '+12.5%', change: '+2.3%', icon: ChartTrendingUp, color: 'from-green-500 to-emerald-500' },
    { label: 'Taux de Conversion', value: '78.2%', change: '+5.1%', icon: UsersIcon, color: 'from-blue-500 to-cyan-500' },
    { label: 'Panier Moyen', value: '8.02 MAD', change: '-0.5%', icon: DollarSignIcon, color: 'from-orange-500 to-red-500' },
    { label: 'Satisfaction Client', value: '4.8/5', change: '+0.2', icon: Star, color: 'from-yellow-500 to-orange-500' }
  ];

  const topProducts = [
    { name: 'Café Expresso', sales: 45, revenue: 180.00, growth: 12.5, icon: Coffee },
    { name: 'Eau Minérale', sales: 32, revenue: 64.00, growth: 8.2, icon: ShoppingCart },
    { name: 'Thé Vert', sales: 28, revenue: 84.00, growth: -2.1, icon: ShoppingCart },
    { name: 'Snack Salé', sales: 15, revenue: 75.00, growth: 15.8, icon: ShoppingCart },
    { name: 'Jus d\'Orange', sales: 22, revenue: 66.00, growth: 5.4, icon: ShoppingCart }
  ];

  const clientInsights = [
    { type: 'active', count: 125, percentage: 65, color: 'from-green-500 to-emerald-500' },
    { type: 'inactive', count: 45, percentage: 23, color: 'from-red-500 to-rose-500' },
    { type: 'new', count: 23, percentage: 12, color: 'from-blue-500 to-cyan-500' }
  ];

  useEffect(() => {
    setLoading(true);
    // Simuler un appel API
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  }, [timeRange, chartType]);

  const formatCurrency = (amount) => {
    return amount.toLocaleString('fr-FR', { style: 'currency', currency: 'MAD' });
  };

  const getChartColor = (type) => {
    switch (type) {
      case 'revenue': return 'from-primary-500 to-text-accent';
      case 'sessions': return 'from-blue-500 to-cyan-500';
      case 'products': return 'from-green-500 to-emerald-500';
      default: return 'from-gray-500 to-slate-500';
    }
  };

  const handleExport = (format) => {
    toast.success(`Exportation en ${format} en cours...`);
  };

  const handleTimeRangeChange = (range) => {
    setTimeRange(range);
    toast.success(`Données mises à jour pour la ${range}`);
  };

  const handleChartTypeChange = (type) => {
    setChartType(type);
    toast.success(`Graphique mis à jour: ${type}`);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className={`${styles.glassCard} p-8`}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className={`${styles.textH1} mb-2`}>Statistiques Détaillées</h1>
            <p className={`${styles.textBody}`}>
              Analyses approfondies et rapports pour optimiser votre espace de coworking
            </p>
          </div>
          <div className="flex space-x-4">
            <button
              onClick={() => handleExport('PDF')}
              className={`${styles.gradientButton} px-4 py-2 text-sm font-medium`}
            >
              <Download className="h-4 w-4" />
              <span>Exporter PDF</span>
            </button>
            <button
              onClick={() => handleExport('Excel')}
              className={`${styles.gradientButton} px-4 py-2 text-sm font-medium`}
            >
              <FileSpreadsheet className="h-4 w-4" />
              <span>Exporter Excel</span>
            </button>
          </div>
        </div>
      </div>

      {/* Time Range Selector */}
      <div className={`${styles.glassCard} p-6`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className={`${styles.textH3}`}>Période d'analyse</h3>
          <div className="flex space-x-2">
            {['jour', 'semaine', 'mois', 'année'].map((range) => (
              <button
                key={range}
                onClick={() => handleTimeRangeChange(range)}
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                  timeRange === range
                    ? 'bg-gradient-to-r from-primary-500 to-text-accent text-white shadow-lg'
                    : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className={`${styles.gridCols3} gap-6`}>
        <div className={`${styles.glassCard} p-6`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`${styles.textMuted} font-medium`}>Revenu Total</p>
              <p className={`${styles.textH2} mt-2`}>
                {formatCurrency(stats.totalRevenue)}
              </p>
              <div className="flex items-center space-x-2 mt-2">
                <TrendingUpIcon className="h-4 w-4 text-green-400" />
                <span className="text-sm text-green-400 font-medium">+12.5% vs mois dernier</span>
              </div>
            </div>
            <div className="h-16 w-16 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl flex items-center justify-center">
              <DollarSign className="h-8 w-8 text-green-400" />
            </div>
          </div>
        </div>

        <div className={`${styles.glassCard} p-6`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`${styles.textMuted} font-medium`}>Sessions Totales</p>
              <p className={`${styles.textH2} mt-2`}>
                {stats.totalSessions}
              </p>
              <div className="flex items-center space-x-2 mt-2">
                <TrendingUpIcon className="h-4 w-4 text-blue-400" />
                <span className="text-sm text-blue-400 font-medium">+8.2% vs mois dernier</span>
              </div>
            </div>
            <div className="h-16 w-16 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-xl flex items-center justify-center">
              <Activity className="h-8 w-8 text-blue-400" />
            </div>
          </div>
        </div>

        <div className={`${styles.glassCard} p-6`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`${styles.textMuted} font-medium`}>Taux d'Occupation</p>
              <p className={`${styles.textH2} mt-2`}>
                {stats.occupancyRate}%
              </p>
              <div className="flex items-center space-x-2 mt-2">
                <ArrowUpRight className="h-4 w-4 text-green-400" />
                <span className="text-sm text-green-400 font-medium">+8.5% vs mois dernier</span>
              </div>
            </div>
            <div className="h-16 w-16 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl flex items-center justify-center">
                <Gauge className="h-8 w-8 text-purple-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className={`${styles.glassCard} p-6`}>
        <h3 className={`${styles.textH3} mb-6`}>Indicateurs de Performance</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {performanceMetrics.map((metric, index) => (
            <div key={index} className={`${styles.glassCard} p-6 group`}>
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
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Main Chart */}
        <div className={`${styles.glassCard} p-6`}>
          <div className="flex items-center justify-between mb-6">
            <h3 className={`${styles.textH3}`}>
              {chartType === 'revenue' ? 'Revenus' : chartType === 'sessions' ? 'Sessions' : 'Produits'}
            </h3>
            <div className="flex space-x-2">
              {['revenue', 'sessions', 'products'].map((type) => (
                <button
                  key={type}
                  onClick={() => handleChartTypeChange(type)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                    chartType === type
                      ? 'bg-gradient-to-r from-primary-500 to-text-accent text-white shadow-lg'
                      : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
                  }`}
                >
                  {type === 'revenue' ? 'Revenus' : type === 'sessions' ? 'Sessions' : 'Produits'}
                </button>
              ))}
            </div>
          </div>
          
          <div className="h-64 bg-gradient-to-t from-slate-800/50 to-transparent rounded-lg border border-slate-600/30 flex items-end justify-around p-4">
            {mockChartData[chartType].data.map((height, index) => (
              <div
                key={index}
                className={`w-8 bg-gradient-to-t ${getChartColor(chartType)} rounded-full opacity-80 hover:opacity-100 transition-all duration-300 group-hover:scale-110`}
                style={{ height: `${height}%` }}
              >
                <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-slate-800/80 px-2 py-1 rounded text-xs text-white whitespace-nowrap">
                  {mockChartData[chartType].labels[index]}
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-4 flex items-center justify-between text-sm">
            <span className={`${styles.textMuted}`}>
              Période: {timeRange === 'jour' ? 'Aujourd\'hui' : timeRange === 'semaine' ? 'Cette semaine' : timeRange === 'mois' ? 'Ce mois-ci' : 'Cette année'}
            </span>
            <span className="text-white font-medium">
              Objectif: {formatCurrency(mockChartData[chartType].target)}
            </span>
          </div>
        </div>

        {/* Client Insights */}
        <div className={`${styles.glassCard} p-6`}>
          <h3 className={`${styles.textH3} mb-6`}>Insights Clients</h3>
          <div className="space-y-6">
            {clientInsights.map((insight, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className={`h-12 w-12 bg-gradient-to-r ${insight.color} rounded-xl flex items-center justify-center`}>
                    <UsersIcon className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-white capitalize">
                      {insight.type === 'active' ? 'Clients Actifs' : insight.type === 'inactive' ? 'Clients Inactifs' : 'Nouveaux Clients'}
                    </p>
                    <p className={`${styles.textMuted}`}>{insight.count} clients</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-white">{insight.percentage}%</p>
                  <div className={`w-24 bg-slate-700 rounded-full h-2 mt-2`}>
                    <div className={`h-2 rounded-full ${insight.color}`} style={{ width: `${insight.percentage}%` }}></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Products */}
      <div className={`${styles.glassCard} p-6`}>
        <div className="flex items-center justify-between mb-6">
          <h3 className={`${styles.textH3}`}>Produits les Plus Populaires</h3>
          <button className={`${styles.textMuted} hover:text-white transition-colors`}>Voir tout</button>
        </div>
        <div className="space-y-4">
          {topProducts.map((product, index) => (
            <div key={product.name} className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg border border-slate-600/30 hover:bg-slate-800/70 transition-all duration-300 group">
              <div className="flex items-center space-x-3">
                <div className="h-12 w-12 bg-gradient-to-br from-text-accent to-primary-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  <product.icon className="h-6 w-6 text-white" />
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
                    product.growth >= 0 ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {product.growth >= 0 ? '+' : ''}{product.growth}%
                  </span>
                  {product.growth >= 0 ? (
                    <ArrowUpRight className="h-3 w-3 text-green-400" />
                  ) : (
                    <ArrowDownRight className="h-3 w-3 text-red-400" />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Export Options */}
      <div className={`${styles.glassCard} p-6`}>
        <h3 className={`${styles.textH3} mb-4`}>Export de Rapports</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => handleExport('PDF')}
            className="flex items-center space-x-4 p-4 bg-slate-800/50 rounded-lg border border-slate-600/30 hover:bg-slate-800/70 transition-all duration-300 group"
          >
            <div className="h-12 w-12 bg-gradient-to-r from-red-500/20 to-pink-500/20 rounded-xl flex items-center justify-center group-hover:from-red-500/40 group-hover:to-pink-500/40 transition-colors">
              <FileText className="h-6 w-6 text-red-400" />
            </div>
            <div className="text-left flex-1">
              <p className="font-medium text-white">Rapport PDF</p>
              <p className={`${styles.textMuted}`}>Format professionnel</p>
            </div>
            <Download className="h-5 w-5 text-slate-300" />
          </button>

          <button
            onClick={() => handleExport('Excel')}
            className="flex items-center space-x-4 p-4 bg-slate-800/50 rounded-lg border border-slate-600/30 hover:bg-slate-800/70 transition-all duration-300 group"
          >
            <div className="h-12 w-12 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl flex items-center justify-center group-hover:from-green-500/40 group-hover:to-emerald-500/40 transition-colors">
              <FileSpreadsheet className="h-6 w-6 text-green-400" />
            </div>
            <div className="text-left flex-1">
              <p className="font-medium text-white">Données Excel</p>
              <p className={`${styles.textMuted}`}>Analyse approfondie</p>
            </div>
            <Download className="h-5 w-5 text-slate-300" />
          </button>

          <button
            onClick={() => handleExport('JSON')}
            className="flex items-center space-x-4 p-4 bg-slate-800/50 rounded-lg border border-slate-600/30 hover:bg-slate-800/70 transition-all duration-300 group"
          >
            <div className="h-12 w-12 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-xl flex items-center justify-center group-hover:from-blue-500/40 group-hover:to-cyan-500/40 transition-colors">
              <FileCode className="h-6 w-6 text-blue-400" />
            </div>
            <div className="text-left flex-1">
              <p className="font-medium text-white">Données JSON</p>
              <p className={`${styles.textMuted}`}>Intégration API</p>
            </div>
            <Download className="h-5 w-5 text-slate-300" />
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className={`${styles.glassCard} p-6`}>
        <h3 className={`${styles.textH3} mb-4`}>Actions Rapides</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="flex items-center space-x-4 p-4 bg-slate-800/50 rounded-lg border border-slate-600/30 hover:bg-slate-800/70 transition-all duration-300 group">
            <div className="h-12 w-12 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl flex items-center justify-center group-hover:from-green-500/40 group-hover:to-emerald-500/40 transition-colors">
              <TrendingUp className="h-6 w-6 text-green-400" />
            </div>
            <div className="text-left flex-1">
              <p className="font-medium text-white">Prévisions</p>
              <p className={`${styles.textMuted}`}>Analyse prédictive</p>
            </div>
          </button>

          <button className="flex items-center space-x-4 p-4 bg-slate-800/50 rounded-lg border border-slate-600/30 hover:bg-slate-800/70 transition-all duration-300 group">
            <div className="h-12 w-12 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-xl flex items-center justify-center group-hover:from-blue-500/40 group-hover:to-cyan-500/40 transition-colors">
              <PieChart className="h-6 w-6 text-blue-400" />
            </div>
            <div className="text-left flex-1">
              <p className="font-medium text-white">Segmentation</p>
              <p className={`${styles.textMuted}`}>Analyse par segments</p>
            </div>
          </button>

          <button className="flex items-center space-x-4 p-4 bg-slate-800/50 rounded-lg border border-slate-600/30 hover:bg-slate-800/70 transition-all duration-300 group">
            <div className="h-12 w-12 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl flex items-center justify-center group-hover:from-purple-500/40 group-hover:to-pink-500/40 transition-colors">
              <Target className="h-6 w-6 text-purple-400" />
            </div>
            <div className="text-left flex-1">
              <p className="font-medium text-white">Objectifs</p>
              <p className={`${styles.textMuted}`}>Suivi des KPI</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Statistics;