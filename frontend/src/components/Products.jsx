import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  ShoppingCart,
  PlusCircle,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  TrendingUp,
  TrendingDown,
  Star,
  ShieldCheck,
  DollarSign,
  Package,
  Coffee,
  Utensils,
  RefreshCw,
  BarChart3,
  AlertTriangle,
  CheckCircle,
  Clock,
  Tag,
  Percent,
  Box
} from 'lucide-react';
import styles from '../styles/DesignSystem.module.css';

const Products = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [loading, setLoading] = useState(false);

  // Données factices pour le moment
  const mockProducts = [
    {
      id: 1,
      name: 'Café Expresso',
      category: 'Boissons',
      price: 4.00,
      stock: 150,
      minStock: 20,
      sales: 45,
      revenue: 180.00,
      status: 'in-stock',
      supplier: 'Café Premium Maroc',
      lastRestock: '2024-01-05',
      margin: 60,
      barcode: 'EXP001',
      image: 'coffee'
    },
    {
      id: 2,
      name: 'Eau Minérale 50cl',
      category: 'Boissons',
      price: 2.00,
      stock: 8,
      minStock: 15,
      sales: 32,
      revenue: 64.00,
      status: 'low-stock',
      supplier: 'Aqua Pure',
      lastRestock: '2023-12-28',
      margin: 50,
      barcode: 'WTR002',
      image: 'water'
    },
    {
      id: 3,
      name: 'Thé Vert',
      category: 'Boissons',
      price: 3.00,
      stock: 45,
      minStock: 10,
      sales: 28,
      revenue: 84.00,
      status: 'in-stock',
      supplier: 'Thé Naturel',
      lastRestock: '2024-01-03',
      margin: 55,
      barcode: 'TEA003',
      image: 'tea'
    },
    {
      id: 4,
      name: 'Croissant au Beurre',
      category: 'Pâtisseries',
      price: 2.50,
      stock: 12,
      minStock: 10,
      sales: 15,
      revenue: 37.50,
      status: 'low-stock',
      supplier: 'Boulangerie Artisanale',
      lastRestock: '2024-01-08',
      margin: 45,
      barcode: 'CRO004',
      image: 'croissant'
    },
    {
      id: 5,
      name: 'Snack Salé',
      category: 'Snacks',
      price: 5.00,
      stock: 25,
      minStock: 15,
      sales: 15,
      revenue: 75.00,
      status: 'in-stock',
      supplier: 'Snack Factory',
      lastRestock: '2024-01-06',
      margin: 40,
      barcode: 'SNK005',
      image: 'snack'
    },
    {
      id: 6,
      name: 'Jus d\'Orange 25cl',
      category: 'Boissons',
      price: 3.00,
      stock: 35,
      minStock: 10,
      sales: 22,
      revenue: 66.00,
      status: 'in-stock',
      supplier: 'Jus Frais',
      lastRestock: '2024-01-04',
      margin: 50,
      barcode: 'JUS006',
      image: 'juice'
    },
    {
      id: 7,
      name: 'Biscuit Chocolat',
      category: 'Pâtisseries',
      price: 1.50,
      stock: 0,
      minStock: 5,
      sales: 8,
      revenue: 12.00,
      status: 'out-of-stock',
      supplier: 'Biscuiterie Douce',
      lastRestock: '2023-12-20',
      margin: 35,
      barcode: 'BIS007',
      image: 'biscuit'
    },
    {
      id: 8,
      name: 'Salade Composée',
      category: 'Repas',
      price: 12.00,
      stock: 18,
      minStock: 5,
      sales: 6,
      revenue: 72.00,
      status: 'in-stock',
      supplier: 'Cuisine Fraîche',
      lastRestock: '2024-01-08',
      margin: 65,
      barcode: 'SAL008',
      image: 'salad'
    }
  ];

  useEffect(() => {
    setLoading(true);
    // Simuler un appel API
    setTimeout(() => {
      setProducts(mockProducts);
      setLoading(false);
    }, 1000);
  }, []);

  const filteredProducts = products
    .filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           product.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           product.supplier.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter = filterType === 'all' || product.status === filterType;
      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'price':
          return a.price - b.price;
        case 'stock':
          return b.stock - a.stock;
        case 'sales':
          return b.sales - a.sales;
        case 'revenue':
          return b.revenue - a.revenue;
        default:
          return 0;
      }
    });

  const getStatusColor = (status) => {
    switch (status) {
      case 'in-stock': return 'text-green-400';
      case 'low-stock': return 'text-yellow-400';
      case 'out-of-stock': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'Boissons': return 'from-blue-500 to-cyan-500';
      case 'Pâtisseries': return 'from-orange-500 to-red-500';
      case 'Snacks': return 'from-purple-500 to-pink-500';
      case 'Repas': return 'from-green-500 to-emerald-500';
      default: return 'from-gray-500 to-slate-500';
    }
  };

  const getProductIcon = (category) => {
    switch (category) {
      case 'Boissons': return <Coffee className="h-6 w-6" />;
      case 'Pâtisseries': return <Utensils className="h-6 w-6" />;
      case 'Snacks': return <Package className="h-6 w-6" />;
      case 'Repas': return <Box className="h-6 w-6" />;
      default: return <ShoppingCart className="h-6 w-6" />;
    }
  };

  const handleAddProduct = () => {
    toast.success('Fonctionnalité bientôt disponible');
  };

  const handleEditProduct = (productId) => {
    toast.success(`Modifier produit ${productId}`);
  };

  const handleDeleteProduct = (productId) => {
    toast.success(`Supprimer produit ${productId}`);
  };

  const handleViewProduct = (productId) => {
    toast.success(`Voir détails produit ${productId}`);
  };

  const handleRestock = (productId) => {
    toast.success(`Réapprovisionnement produit ${productId}`);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'in-stock': return <CheckCircle className="h-4 w-4" />;
      case 'low-stock': return <AlertTriangle className="h-4 w-4" />;
      case 'out-of-stock': return <Clock className="h-4 w-4" />;
      default: return <ShoppingCart className="h-4 w-4" />;
    }
  };

  const formatCurrency = (amount) => {
    return amount.toLocaleString('fr-FR', { style: 'currency', currency: 'MAD' });
  };

  const getStockStatus = (stock, minStock) => {
    if (stock === 0) return 'out-of-stock';
    if (stock <= minStock) return 'low-stock';
    return 'in-stock';
  };

  const calculateTotalRevenue = () => {
    return filteredProducts.reduce((sum, product) => sum + product.revenue, 0);
  };

  const calculateTotalStock = () => {
    return filteredProducts.reduce((sum, product) => sum + product.stock, 0);
  };

  const getLowStockCount = () => {
    return filteredProducts.filter(p => p.stock <= p.minStock && p.stock > 0).length;
  };

  const getOutOfStockCount = () => {
    return filteredProducts.filter(p => p.stock === 0).length;
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className={`${styles.glassCard} p-8`}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className={`${styles.textH1} mb-2`}>Gestion du Stock</h1>
            <p className={`${styles.textBody}`}>
              Gérez votre inventaire, suivez les ventes et optimisez votre approvisionnement
            </p>
          </div>
          <button
            onClick={handleAddProduct}
            className={`${styles.gradientButton} px-6 py-3 font-semibold`}
          >
            <PlusCircle className="h-5 w-5" />
            <span>Ajouter un produit</span>
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className={`${styles.gridCols3} gap-6`}>
        <div className={`${styles.glassCard} p-6`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`${styles.textMuted} font-medium`}>Total Produits</p>
              <p className={`${styles.textH2} mt-2`}>{products.length}</p>
            </div>
            <div className="h-16 w-16 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-xl flex items-center justify-center">
              <ShoppingCart className="h-8 w-8 text-blue-400" />
            </div>
          </div>
        </div>

        <div className={`${styles.glassCard} p-6`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`${styles.textMuted} font-medium`}>Produits en Stock</p>
              <p className={`${styles.textH2} mt-2`}>{calculateTotalStock()}</p>
            </div>
            <div className="h-16 w-16 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl flex items-center justify-center">
              <Package className="h-8 w-8 text-green-400" />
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

      {/* Alerts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {getLowStockCount() > 0 && (
          <div className={`${styles.glassCard} p-6 border-l-4 border-yellow-500`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <AlertTriangle className="h-6 w-6 text-yellow-400" />
                <div>
                  <h4 className="font-semibold text-white">{getLowStockCount()} produit(s) en stock faible</h4>
                  <p className={`${styles.textMuted}`}>Nécessite un réapprovisionnement</p>
                </div>
              </div>
              <button className="px-4 py-2 bg-yellow-500/20 text-yellow-400 rounded-lg hover:bg-yellow-500/30 transition-colors">
                Voir les produits
              </button>
            </div>
          </div>
        )}
        
        {getOutOfStockCount() > 0 && (
          <div className={`${styles.glassCard} p-6 border-l-4 border-red-500`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Clock className="h-6 w-6 text-red-400" />
                <div>
                  <h4 className="font-semibold text-white">{getOutOfStockCount()} produit(s) en rupture</h4>
                  <p className={`${styles.textMuted}`}>Urgence de réapprovisionnement</p>
                </div>
              </div>
              <button className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors">
                Commander maintenant
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Filters and Search */}
      <div className={`${styles.glassCard} p-6`}>
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher un produit par nom, catégorie ou fournisseur..."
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
              <option value="in-stock">En stock</option>
              <option value="low-stock">Stock faible</option>
              <option value="out-of-stock">Rupture de stock</option>
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className={`${styles.modernSelect}`}
            >
              <option value="name">Trier par nom</option>
              <option value="price">Trier par prix</option>
              <option value="stock">Trier par stock</option>
              <option value="sales">Trier par ventes</option>
              <option value="revenue">Trier par revenus</option>
            </select>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className={`${styles.glassCard} p-6`}>
        <div className="flex items-center justify-between mb-6">
          <h3 className={`${styles.textH3}`}>Inventaire des Produits</h3>
          <div className="flex items-center space-x-2">
            <span className={`${styles.textMuted}`}>
              {filteredProducts.length} produit{filteredProducts.length > 1 ? 's' : ''}
            </span>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className={`${styles.spinner}`}></div>
            <span className="ml-4 text-slate-400">Chargement des produits...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <div key={product.id} className="border border-slate-600/30 rounded-xl p-6 hover:bg-slate-800/50 transition-all duration-300 group">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className={`h-12 w-12 bg-gradient-to-r ${getCategoryColor(product.category)} rounded-xl flex items-center justify-center text-white`}>
                      {getProductIcon(product.category)}
                    </div>
                    <div>
                      <h4 className="font-semibold text-white text-lg">{product.name}</h4>
                      <p className={`${styles.textMuted}`}>{product.category}</p>
                    </div>
                  </div>
                  <div className={`flex items-center space-x-2 ${getStatusColor(product.status)}`}>
                    {getStatusIcon(product.status)}
                    <span className="capitalize font-medium">{product.status}</span>
                  </div>
                </div>

                <div className="space-y-3 mb-4">
                  <div className="flex items-center justify-between">
                    <span className={`${styles.textMuted}`}>Prix de vente</span>
                    <span className="font-semibold text-white">{formatCurrency(product.price)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={`${styles.textMuted}`}>Marge bénéficiaire</span>
                    <span className="font-semibold text-green-400">+{product.margin}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={`${styles.textMuted}`}>Stock actuel</span>
                    <span className={`font-semibold ${product.stock <= product.minStock && product.stock > 0 ? 'text-yellow-400' : product.stock === 0 ? 'text-red-400' : 'text-green-400'}`}>
                      {product.stock} unités
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={`${styles.textMuted}`}>Stock minimum</span>
                    <span className="font-semibold text-slate-400">{product.minStock} unités</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="text-center p-3 bg-slate-800/50 rounded-lg">
                    <p className={`${styles.textMuted} text-sm`}>Ventes</p>
                    <p className="text-white font-bold text-lg">{product.sales}</p>
                  </div>
                  <div className="text-center p-3 bg-slate-800/50 rounded-lg">
                    <p className={`${styles.textMuted} text-sm`}>Revenus</p>
                    <p className="text-white font-bold text-lg">{formatCurrency(product.revenue)}</p>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className={`${styles.textMuted}`}>Fournisseur</span>
                    <span className="text-white">{product.supplier}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className={`${styles.textMuted}`}>Code barre</span>
                    <span className="text-white font-mono">{product.barcode}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className={`${styles.textMuted}`}>Dernier réappro.</span>
                    <span className="text-white">{product.lastRestock}</span>
                  </div>
                </div>

                <div className="flex space-x-2">
                  <button
                    onClick={() => handleViewProduct(product.id)}
                    className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-slate-700/50 rounded-lg hover:bg-slate-600/50 transition-colors"
                  >
                    <Eye className="h-4 w-4" />
                    <span>Voir</span>
                  </button>
                  <button
                    onClick={() => handleEditProduct(product.id)}
                    className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-slate-700/50 rounded-lg hover:bg-slate-600/50 transition-colors"
                  >
                    <Edit className="h-4 w-4" />
                    <span>Modifier</span>
                  </button>
                  {product.status === 'low-stock' || product.status === 'out-of-stock' ? (
                    <button
                      onClick={() => handleRestock(product.id)}
                      className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-yellow-500/20 text-yellow-400 rounded-lg hover:bg-yellow-500/30 transition-colors"
                    >
                      <RefreshCw className="h-4 w-4" />
                      <span>Réappro.</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleDeleteProduct(product.id)}
                      className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-red-900/20 text-red-400 rounded-lg hover:bg-red-900/40 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>Supprimer</span>
                    </button>
                  )}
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
              <RefreshCw className="h-6 w-6 text-green-400" />
            </div>
            <div className="text-left flex-1">
              <p className="font-medium text-white">Réapprovisionnement</p>
              <p className={`${styles.textMuted}`}>Commandes fournisseurs</p>
            </div>
          </button>

          <button className="flex items-center space-x-4 p-4 bg-slate-800/50 rounded-lg border border-slate-600/30 hover:bg-slate-800/70 transition-all duration-300 group">
            <div className="h-12 w-12 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-xl flex items-center justify-center group-hover:from-blue-500/40 group-hover:to-cyan-500/40 transition-colors">
              <BarChart3 className="h-6 w-6 text-blue-400" />
            </div>
            <div className="text-left flex-1">
              <p className="font-medium text-white">Analyse des ventes</p>
              <p className={`${styles.textMuted}`}>Performances, tendances</p>
            </div>
          </button>

          <button className="flex items-center space-x-4 p-4 bg-slate-800/50 rounded-lg border border-slate-600/30 hover:bg-slate-800/70 transition-all duration-300 group">
            <div className="h-12 w-12 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl flex items-center justify-center group-hover:from-purple-500/40 group-hover:to-pink-500/40 transition-colors">
              <Package className="h-6 w-6 text-purple-400" />
            </div>
            <div className="text-left flex-1">
              <p className="font-medium text-white">Inventaire physique</p>
              <p className={`${styles.textMuted}`}>Comptage, ajustements</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Products;