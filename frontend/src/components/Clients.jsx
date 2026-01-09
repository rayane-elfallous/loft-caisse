import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  Users,
  PlusCircle,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  Calendar,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Star,
  ShieldCheck,
  Clock,
  UserPlus,
  UserCheck,
  UserX
} from 'lucide-react';
import styles from '../styles/DesignSystem.module.css';

const Clients = () => {
  const navigate = useNavigate();
  const [clients, setClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [loading, setLoading] = useState(false);

  // Données factices pour le moment
  const mockClients = [
    {
      id: 1,
      name: 'Sarah Johnson',
      email: 'sarah.johnson@example.com',
      phone: '+212 6 12 34 56 78',
      membership: 'Premium',
      status: 'active',
      totalSpent: 850.00,
      sessions: 23,
      lastVisit: '2024-01-08',
      joinDate: '2023-12-15',
      avatar: 'SJ'
    },
    {
      id: 2,
      name: 'Mohammed Ali',
      email: 'mohammed.ali@example.com',
      phone: '+212 6 23 45 67 89',
      membership: 'Standard',
      status: 'active',
      totalSpent: 420.50,
      sessions: 12,
      lastVisit: '2024-01-07',
      joinDate: '2023-11-20',
      avatar: 'MA'
    },
    {
      id: 3,
      name: 'Fatima Zahra',
      email: 'fatima.zahra@example.com',
      phone: '+212 6 34 56 78 90',
      membership: 'Basic',
      status: 'inactive',
      totalSpent: 180.00,
      sessions: 5,
      lastVisit: '2023-12-28',
      joinDate: '2023-12-01',
      avatar: 'FZ'
    },
    {
      id: 4,
      name: 'Youssef Benhida',
      email: 'youssef.benhida@example.com',
      phone: '+212 6 45 67 89 01',
      membership: 'Premium',
      status: 'active',
      totalSpent: 1200.00,
      sessions: 35,
      lastVisit: '2024-01-08',
      joinDate: '2023-10-10',
      avatar: 'YB'
    },
    {
      id: 5,
      name: 'Laila El Amrani',
      email: 'laila.elamrani@example.com',
      phone: '+212 6 56 78 90 12',
      membership: 'Standard',
      status: 'pending',
      totalSpent: 0.00,
      sessions: 0,
      lastVisit: null,
      joinDate: '2024-01-05',
      avatar: 'LE'
    }
  ];

  useEffect(() => {
    setLoading(true);
    // Simuler un appel API
    setTimeout(() => {
      setClients(mockClients);
      setLoading(false);
    }, 1000);
  }, []);

  const filteredClients = clients
    .filter(client => {
      const matchesSearch = client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           client.phone.includes(searchTerm);
      const matchesFilter = filterType === 'all' || client.status === filterType;
      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'totalSpent':
          return b.totalSpent - a.totalSpent;
        case 'sessions':
          return b.sessions - a.sessions;
        case 'lastVisit':
          return new Date(b.lastVisit || 0) - new Date(a.lastVisit || 0);
        default:
          return 0;
      }
    });

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-green-400';
      case 'inactive': return 'text-red-400';
      case 'pending': return 'text-yellow-400';
      default: return 'text-gray-400';
    }
  };

  const getMembershipColor = (membership) => {
    switch (membership) {
      case 'Premium': return 'from-purple-500 to-pink-500';
      case 'Standard': return 'from-blue-500 to-cyan-500';
      case 'Basic': return 'from-gray-500 to-slate-500';
      default: return 'from-gray-500 to-slate-500';
    }
  };

  const handleAddClient = () => {
    toast.success('Fonctionnalité bientôt disponible');
  };

  const handleEditClient = (clientId) => {
    toast.success(`Modifier client ${clientId}`);
  };

  const handleDeleteClient = (clientId) => {
    toast.success(`Supprimer client ${clientId}`);
  };

  const handleViewClient = (clientId) => {
    toast.success(`Voir détails client ${clientId}`);
  };

  const formatCurrency = (amount) => {
    return amount.toLocaleString('fr-FR', { style: 'currency', currency: 'MAD' });
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active': return <UserCheck className="h-4 w-4" />;
      case 'inactive': return <UserX className="h-4 w-4" />;
      case 'pending': return <Clock className="h-4 w-4" />;
      default: return <UserPlus className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className={`${styles.glassCard} p-8`}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className={`${styles.textH1} mb-2`}>Gestion des Clients</h1>
            <p className={`${styles.textBody}`}>
              Gérez votre base de clients, suivez leurs activités et optimisez votre relation client
            </p>
          </div>
          <button
            onClick={handleAddClient}
            className={`${styles.gradientButton} px-6 py-3 font-semibold`}
          >
            <PlusCircle className="h-5 w-5" />
            <span>Ajouter un client</span>
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className={`${styles.gridCols3} gap-6`}>
        <div className={`${styles.glassCard} p-6`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`${styles.textMuted} font-medium`}>Total Clients</p>
              <p className={`${styles.textH2} mt-2`}>{clients.length}</p>
            </div>
            <div className="h-16 w-16 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-xl flex items-center justify-center">
              <Users className="h-8 w-8 text-blue-400" />
            </div>
          </div>
        </div>

        <div className={`${styles.glassCard} p-6`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`${styles.textMuted} font-medium`}>Clients Actifs</p>
              <p className={`${styles.textH2} mt-2`}>
                {clients.filter(c => c.status === 'active').length}
              </p>
            </div>
            <div className="h-16 w-16 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl flex items-center justify-center">
              <UserCheck className="h-8 w-8 text-green-400" />
            </div>
          </div>
        </div>

        <div className={`${styles.glassCard} p-6`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`${styles.textMuted} font-medium`}>Revenu Total</p>
              <p className={`${styles.textH2} mt-2`}>
                {formatCurrency(clients.reduce((sum, c) => sum + c.totalSpent, 0))}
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
              placeholder="Rechercher un client par nom, email ou téléphone..."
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
              <option value="active">Actifs</option>
              <option value="inactive">Inactifs</option>
              <option value="pending">En attente</option>
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className={`${styles.modernSelect}`}
            >
              <option value="name">Trier par nom</option>
              <option value="totalSpent">Trier par dépenses</option>
              <option value="sessions">Trier par sessions</option>
              <option value="lastVisit">Trier par dernière visite</option>
            </select>
          </div>
        </div>
      </div>

      {/* Clients Table */}
      <div className={`${styles.glassCard} p-6`}>
        <div className="flex items-center justify-between mb-6">
          <h3 className={`${styles.textH3}`}>Liste des Clients</h3>
          <div className="flex items-center space-x-2">
            <span className={`${styles.textMuted}`}>
              {filteredClients.length} client{filteredClients.length > 1 ? 's' : ''}
            </span>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className={`${styles.spinner}`}></div>
            <span className="ml-4 text-slate-400">Chargement des clients...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-600/30">
                  <th className="text-left py-4 px-4 text-slate-400 font-medium">Client</th>
                  <th className="text-left py-4 px-4 text-slate-400 font-medium">Contact</th>
                  <th className="text-left py-4 px-4 text-slate-400 font-medium">Abonnement</th>
                  <th className="text-left py-4 px-4 text-slate-400 font-medium">Statut</th>
                  <th className="text-left py-4 px-4 text-slate-400 font-medium">Dépenses</th>
                  <th className="text-left py-4 px-4 text-slate-400 font-medium">Sessions</th>
                  <th className="text-left py-4 px-4 text-slate-400 font-medium">Dernière visite</th>
                  <th className="text-left py-4 px-4 text-slate-400 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredClients.map((client) => (
                  <tr key={client.id} className="border-b border-slate-600/20 hover:bg-slate-800/50 transition-colors">
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-3">
                        <div className={`h-10 w-10 bg-gradient-to-r ${getMembershipColor(client.membership)} rounded-full flex items-center justify-center text-white font-semibold`}>
                          {client.avatar}
                        </div>
                        <div>
                          <p className="font-medium text-white">{client.name}</p>
                          <p className={`${styles.textMuted}`}>{client.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex flex-col">
                        <span className="text-white">{client.phone}</span>
                        <span className={`${styles.textMuted}`}>{client.membership}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r ${getMembershipColor(client.membership)} text-white`}>
                        {client.membership}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className={`flex items-center space-x-2 ${getStatusColor(client.status)}`}>
                        {getStatusIcon(client.status)}
                        <span className="capitalize font-medium">{client.status}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="font-semibold text-white">
                        {formatCurrency(client.totalSpent)}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-white">{client.sessions}</span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex flex-col">
                        <span className="text-white">{client.lastVisit || 'Jamais'}</span>
                        <span className={`${styles.textMuted}`}>{client.joinDate}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleViewClient(client.id)}
                          className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors"
                          title="Voir les détails"
                        >
                          <Eye className="h-4 w-4 text-slate-300" />
                        </button>
                        <button
                          onClick={() => handleEditClient(client.id)}
                          className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors"
                          title="Modifier"
                        >
                          <Edit className="h-4 w-4 text-slate-300" />
                        </button>
                        <button
                          onClick={() => handleDeleteClient(client.id)}
                          className="p-2 hover:bg-red-900/20 rounded-lg transition-colors"
                          title="Supprimer"
                        >
                          <Trash2 className="h-4 w-4 text-red-400" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className={`${styles.glassCard} p-6`}>
        <h3 className={`${styles.textH3} mb-4`}>Actions Rapides</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="flex items-center space-x-4 p-4 bg-slate-800/50 rounded-lg border border-slate-600/30 hover:bg-slate-800/70 transition-all duration-300 group">
            <div className="h-12 w-12 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl flex items-center justify-center group-hover:from-green-500/40 group-hover:to-emerald-500/40 transition-colors">
              <UserPlus className="h-6 w-6 text-green-400" />
            </div>
            <div className="text-left flex-1">
              <p className="font-medium text-white">Importer des clients</p>
              <p className={`${styles.textMuted}`}>Import CSV, Excel</p>
            </div>
          </button>

          <button className="flex items-center space-x-4 p-4 bg-slate-800/50 rounded-lg border border-slate-600/30 hover:bg-slate-800/70 transition-all duration-300 group">
            <div className="h-12 w-12 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-xl flex items-center justify-center group-hover:from-blue-500/40 group-hover:to-cyan-500/40 transition-colors">
              <ShieldCheck className="h-6 w-6 text-blue-400" />
            </div>
            <div className="text-left flex-1">
              <p className="font-medium text-white">Vérifier les comptes</p>
              <p className={`${styles.textMuted}`}>Vérification d'identité</p>
            </div>
          </button>

          <button className="flex items-center space-x-4 p-4 bg-slate-800/50 rounded-lg border border-slate-600/30 hover:bg-slate-800/70 transition-all duration-300 group">
            <div className="h-12 w-12 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl flex items-center justify-center group-hover:from-purple-500/40 group-hover:to-pink-500/40 transition-colors">
              <TrendingUp className="h-6 w-6 text-purple-400" />
            </div>
            <div className="text-left flex-1">
              <p className="font-medium text-white">Exporter les statistiques</p>
              <p className={`${styles.textMuted}`}>PDF, Excel, CSV</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Clients;