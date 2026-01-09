import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  Calendar,
  PlusCircle,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  Clock,
  Users,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Star,
  ShieldCheck,
  Play,
  Pause,
  StopCircle,
  Calendar as CalendarIcon,
  User,
  Coffee,
  ShoppingCart,
  CreditCard,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import styles from '../styles/DesignSystem.module.css';

const Sessions = () => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [loading, setLoading] = useState(false);

  // Données factices pour le moment
  const mockSessions = [
    {
      id: 1,
      clientName: 'Sarah Johnson',
      clientEmail: 'sarah.johnson@example.com',
      type: 'full-day',
      status: 'completed',
      startTime: '09:00',
      endTime: '18:00',
      duration: '9h',
      date: '2024-01-08',
      price: 15.00,
      additionalProducts: [
        { name: 'Café Latte', price: 4.00 },
        { name: 'Croissant', price: 2.50 }
      ],
      totalAmount: 21.50,
      paymentStatus: 'paid',
      workspace: 'Espace Calme',
      notes: 'Session productive, client satisfait'
    },
    {
      id: 2,
      clientName: 'Mohammed Ali',
      clientEmail: 'mohammed.ali@example.com',
      type: 'half-day',
      status: 'completed',
      startTime: '14:00',
      endTime: '18:00',
      duration: '4h',
      date: '2024-01-08',
      price: 12.50,
      additionalProducts: [
        { name: 'Eau Minérale', price: 2.00 }
      ],
      totalAmount: 14.50,
      paymentStatus: 'paid',
      workspace: 'Espace Collaboratif',
      notes: 'Réunion d\'équipe'
    },
    {
      id: 3,
      clientName: 'Fatima Zahra',
      clientEmail: 'fatima.zahra@example.com',
      type: 'hourly',
      status: 'in-progress',
      startTime: '10:30',
      endTime: null,
      duration: '2h 15m',
      date: '2024-01-08',
      price: 6.25,
      additionalProducts: [],
      totalAmount: 6.25,
      paymentStatus: 'pending',
      workspace: 'Espace Bureau',
      notes: 'Travail freelance'
    },
    {
      id: 4,
      clientName: 'Youssef Benhida',
      clientEmail: 'youssef.benhida@example.com',
      type: 'full-day',
      status: 'completed',
      startTime: '08:30',
      endTime: '17:30',
      duration: '9h',
      date: '2024-01-07',
      price: 15.00,
      additionalProducts: [
        { name: 'Café Expresso', price: 3.00 },
        { name: 'Snack Salé', price: 5.00 },
        { name: 'Jus d\'Orange', price: 3.00 }
      ],
      totalAmount: 26.00,
      paymentStatus: 'paid',
      workspace: 'Espace Calme',
      notes: 'Client Premium, très satisfait'
    },
    {
      id: 5,
      clientName: 'Laila El Amrani',
      clientEmail: 'laila.elamrani@example.com',
      type: 'hourly',
      status: 'scheduled',
      startTime: '11:00',
      endTime: '13:00',
      duration: '2h',
      date: '2024-01-09',
      price: 3.75,
      additionalProducts: [],
      totalAmount: 3.75,
      paymentStatus: 'pending',
      workspace: 'Espace Bureau',
      notes: 'Première visite'
    }
  ];

  useEffect(() => {
    setLoading(true);
    // Simuler un appel API
    setTimeout(() => {
      setSessions(mockSessions);
      setLoading(false);
    }, 1000);
  }, []);

  const filteredSessions = sessions
    .filter(session => {
      const matchesSearch = session.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           session.clientEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           session.workspace.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter = filterType === 'all' || session.status === filterType;
      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(b.date) - new Date(a.date);
        case 'amount':
          return b.totalAmount - a.totalAmount;
        case 'duration':
          return b.duration.localeCompare(a.duration);
        case 'client':
          return a.clientName.localeCompare(b.clientName);
        default:
          return 0;
      }
    });

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'text-green-400';
      case 'in-progress': return 'text-blue-400';
      case 'scheduled': return 'text-yellow-400';
      case 'cancelled': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'paid': return 'text-green-400';
      case 'pending': return 'text-yellow-400';
      case 'failed': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getSessionTypeColor = (type) => {
    switch (type) {
      case 'full-day': return 'from-blue-500 to-cyan-500';
      case 'half-day': return 'from-green-500 to-emerald-500';
      case 'hourly': return 'from-purple-500 to-pink-500';
      default: return 'from-gray-500 to-slate-500';
    }
  };

  const handleAddSession = () => {
    toast.success('Fonctionnalité bientôt disponible');
  };

  const handleEditSession = (sessionId) => {
    toast.success(`Modifier session ${sessionId}`);
  };

  const handleDeleteSession = (sessionId) => {
    toast.success(`Supprimer session ${sessionId}`);
  };

  const handleViewSession = (sessionId) => {
    toast.success(`Voir détails session ${sessionId}`);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'in-progress': return <Play className="h-4 w-4" />;
      case 'scheduled': return <CalendarIcon className="h-4 w-4" />;
      case 'cancelled': return <AlertCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const getPaymentStatusIcon = (status) => {
    switch (status) {
      case 'paid': return <CreditCard className="h-4 w-4" />;
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'failed': return <AlertCircle className="h-4 w-4" />;
      default: return <CreditCard className="h-4 w-4" />;
    }
  };

  const formatCurrency = (amount) => {
    return amount.toLocaleString('fr-FR', { style: 'currency', currency: 'MAD' });
  };

  const calculateTotalRevenue = () => {
    return filteredSessions.reduce((sum, session) => sum + session.totalAmount, 0);
  };

  const getActiveSessionsCount = () => {
    return filteredSessions.filter(s => s.status === 'in-progress').length;
  };

  const getCompletedSessionsCount = () => {
    return filteredSessions.filter(s => s.status === 'completed').length;
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className={`${styles.glassCard} p-8`}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className={`${styles.textH1} mb-2`}>Gestion des Sessions</h1>
            <p className={`${styles.textBody}`}>
              Planifiez, gérez et suivez toutes les sessions de votre espace de coworking
            </p>
          </div>
          <button
            onClick={handleAddSession}
            className={`${styles.gradientButton} px-6 py-3 font-semibold`}
          >
            <PlusCircle className="h-5 w-5" />
            <span>Nouvelle session</span>
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className={`${styles.gridCols3} gap-6`}>
        <div className={`${styles.glassCard} p-6`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`${styles.textMuted} font-medium`}>Sessions Aujourd'hui</p>
              <p className={`${styles.textH2} mt-2`}>{filteredSessions.length}</p>
            </div>
            <div className="h-16 w-16 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-xl flex items-center justify-center">
              <Calendar className="h-8 w-8 text-blue-400" />
            </div>
          </div>
        </div>

        <div className={`${styles.glassCard} p-6`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`${styles.textMuted} font-medium`}>Sessions Actives</p>
              <p className={`${styles.textH2} mt-2`}>{getActiveSessionsCount()}</p>
            </div>
            <div className="h-16 w-16 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl flex items-center justify-center">
              <Play className="h-8 w-8 text-green-400" />
            </div>
          </div>
        </div>

        <div className={`${styles.glassCard} p-6`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`${styles.textMuted} font-medium`}>Revenu Total</p>
              <p className={`${styles.textH2} mt-2`}>
                {formatCurrency(calculateTotalRevenue())}
              </p>
            </div>
            <div className="h-16 w-16 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl flex items-center justify-center">
              <DollarSign className="h-8 w-8 text-purple-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className={`${styles.glassCard} p-6`}>
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher une session par client, espace ou date..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`${styles.modernInput} pl-10`}
            />
          </div>
          <div className="flex gap-4">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className={`${styles.modernSelect}`}
            >
              <option value="all">Tous les statuts</option>
              <option value="completed">Terminées</option>
              <option value="in-progress">En cours</option>
              <option value="scheduled">Planifiées</option>
              <option value="cancelled">Annulées</option>
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className={`${styles.modernSelect}`}
            >
              <option value="date">Trier par date</option>
              <option value="amount">Trier par montant</option>
              <option value="duration">Trier par durée</option>
              <option value="client">Trier par client</option>
            </select>
          </div>
        </div>
      </div>

      {/* Sessions List */}
      <div className={`${styles.glassCard} p-6`}>
        <div className="flex items-center justify-between mb-6">
          <h3 className={`${styles.textH3}`}>Liste des Sessions</h3>
          <div className="flex items-center space-x-2">
            <span className={`${styles.textMuted}`}>
              {filteredSessions.length} session{filteredSessions.length > 1 ? 's' : ''}
            </span>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className={`${styles.spinner}`}></div>
            <span className="ml-4 text-slate-400">Chargement des sessions...</span>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredSessions.map((session) => (
              <div key={session.id} className="border border-slate-600/30 rounded-xl p-6 hover:bg-slate-800/50 transition-all duration-300 group">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <div className={`h-12 w-12 bg-gradient-to-r ${getSessionTypeColor(session.type)} rounded-xl flex items-center justify-center text-white font-semibold`}>
                      {session.type === 'full-day' ? 'J' : session.type === 'half-day' ? '1/2' : 'H'}
                    </div>
                    <div>
                      <h4 className="font-semibold text-white text-lg">{session.clientName}</h4>
                      <p className={`${styles.textMuted}`}>{session.clientEmail}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className={`flex items-center space-x-2 ${getStatusColor(session.status)}`}>
                      {getStatusIcon(session.status)}
                      <span className="capitalize font-medium">{session.status}</span>
                    </div>
                    <div className={`flex items-center space-x-2 ${getPaymentStatusColor(session.paymentStatus)}`}>
                      {getPaymentStatusIcon(session.paymentStatus)}
                      <span className="capitalize font-medium">{session.paymentStatus}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                  <div className="flex items-center space-x-3">
                    <Clock className="h-5 w-5 text-slate-400" />
                    <div>
                      <p className={`${styles.textMuted}`}>Heure de début</p>
                      <p className="text-white font-medium">{session.startTime}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Clock className="h-5 w-5 text-slate-400" />
                    <div>
                      <p className={`${styles.textMuted}`}>Heure de fin</p>
                      <p className="text-white font-medium">{session.endTime || 'En cours'}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Users className="h-5 w-5 text-slate-400" />
                    <div>
                      <p className={`${styles.textMuted}`}>Durée</p>
                      <p className="text-white font-medium">{session.duration}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <CalendarIcon className="h-5 w-5 text-slate-400" />
                    <div>
                      <p className={`${styles.textMuted}`}>Date</p>
                      <p className="text-white font-medium">{session.date}</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="flex items-center space-x-3">
                    <Coffee className="h-5 w-5 text-slate-400" />
                    <div>
                      <p className={`${styles.textMuted}`}>Espace de travail</p>
                      <p className="text-white font-medium">{session.workspace}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <DollarSign className="h-5 w-5 text-slate-400" />
                    <div>
                      <p className={`${styles.textMuted}`}>Prix de base</p>
                      <p className="text-white font-medium">{formatCurrency(session.price)}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <ShoppingCart className="h-5 w-5 text-slate-400" />
                    <div>
                      <p className={`${styles.textMuted}`}>Produits supplémentaires</p>
                      <p className="text-white font-medium">
                        {session.additionalProducts.length > 0 
                          ? session.additionalProducts.map(p => p.name).join(', ')
                          : 'Aucun'
                        }
                      </p>
                    </div>
                  </div>
                </div>

                {session.notes && (
                  <div className="mb-4">
                    <p className={`${styles.textMuted} mb-2`}>Notes</p>
                    <p className="text-white bg-slate-800/50 p-3 rounded-lg">{session.notes}</p>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <span className="text-2xl font-bold text-white">
                      {formatCurrency(session.totalAmount)}
                    </span>
                    <span className={`${styles.textMuted}`}>
                      dont {formatCurrency(session.price)} session + {formatCurrency(session.totalAmount - session.price)} produits
                    </span>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleViewSession(session.id)}
                      className="flex items-center space-x-2 px-4 py-2 bg-slate-700/50 rounded-lg hover:bg-slate-600/50 transition-colors"
                    >
                      <Eye className="h-4 w-4" />
                      <span>Voir</span>
                    </button>
                    <button
                      onClick={() => handleEditSession(session.id)}
                      className="flex items-center space-x-2 px-4 py-2 bg-slate-700/50 rounded-lg hover:bg-slate-600/50 transition-colors"
                    >
                      <Edit className="h-4 w-4" />
                      <span>Modifier</span>
                    </button>
                    <button
                      onClick={() => handleDeleteSession(session.id)}
                      className="flex items-center space-x-2 px-4 py-2 bg-red-900/20 text-red-400 rounded-lg hover:bg-red-900/40 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>Supprimer</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className={`${styles.glassCard} p-6`}>
        <h3 className={`${styles.textH3} mb-4`}>Actions Rapides</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="flex items-center space-x-4 p-4 bg-slate-800/50 rounded-lg border border-slate-600/30 hover:bg-slate-800/70 transition-all duration-300 group">
            <div className="h-12 w-12 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl flex items-center justify-center group-hover:from-green-500/40 group-hover:to-emerald-500/40 transition-colors">
              <PlusCircle className="h-6 w-6 text-green-400" />
            </div>
            <div className="text-left flex-1">
              <p className="font-medium text-white">Planifier une session</p>
              <p className={`${styles.textMuted}`}>Réservation instantanée</p>
            </div>
          </button>

          <button className="flex items-center space-x-4 p-4 bg-slate-800/50 rounded-lg border border-slate-600/30 hover:bg-slate-800/70 transition-all duration-300 group">
            <div className="h-12 w-12 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-xl flex items-center justify-center group-hover:from-blue-500/40 group-hover:to-cyan-500/40 transition-colors">
              <Clock className="h-6 w-6 text-blue-400" />
            </div>
            <div className="text-left flex-1">
              <p className="font-medium text-white">Gérer les réservations</p>
              <p className={`${styles.textMuted}`}>Calendrier, disponibilités</p>
            </div>
          </button>

          <button className="flex items-center space-x-4 p-4 bg-slate-800/50 rounded-lg border border-slate-600/30 hover:bg-slate-800/70 transition-all duration-300 group">
            <div className="h-12 w-12 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl flex items-center justify-center group-hover:from-purple-500/40 group-hover:to-pink-500/40 transition-colors">
              <TrendingUp className="h-6 w-6 text-purple-400" />
            </div>
            <div className="text-left flex-1">
              <p className="font-medium text-white">Exporter les rapports</p>
              <p className={`${styles.textMuted}`}>PDF, Excel, CSV</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sessions;