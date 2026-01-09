import React, { useState, useEffect } from 'react';
import { 
  ShoppingCart, 
  Plus, 
  Minus, 
  Trash2, 
  CreditCard, 
  DollarSign, 
  Search, 
  Filter, 
  Calendar,
  User,
  Receipt,
  AlertCircle,
  CheckCircle,
  Clock,
  Package
} from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useProducts } from '../hooks/useProducts';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-hot-toast';

const POS = () => {
  const { user } = useAuth();
  const { 
    items, 
    subtotal, 
    discount, 
    discountAmount, 
    total, 
    addItem, 
    updateQuantity, 
    removeItem, 
    clearCart, 
    applyDiscount,
    checkout,
    loading: cartLoading,
    receipt
  } = useCart();

  const { 
    products, 
    loading: productsLoading, 
    categories, 
    fetchProducts, 
    searchProducts 
  } = useProducts();

  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [checkoutData, setCheckoutData] = useState({
    paymentMethod: 'cash',
    amountPaid: 0,
    clientId: null,
    clientName: '',
    clientPhone: ''
  });
  const [showClientForm, setShowClientForm] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    if (searchQuery.length >= 2) {
      searchProducts(searchQuery);
    } else {
      fetchProducts();
    }
  }, [searchQuery, searchProducts, fetchProducts]);

  const filteredProducts = products.filter(product => {
    const matchesCategory = activeCategory === 'all' || product.category === activeCategory;
    const matchesSearch = searchQuery === '' || 
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.category.toLowerCase().includes(searchQuery.toLowerCase());
    const isAvailable = product.is_available;
    
    return matchesCategory && matchesSearch && isAvailable;
  });

  const handleAddToCart = async (product) => {
    const success = await addItem(product, 1);
    if (success) {
      toast.success(`${product.name} ajouté au panier`);
    }
  };

  const handleCheckout = () => {
    if (items.length === 0) {
      toast.error('Le panier est vide');
      return;
    }
    
    setCheckoutData({
      ...checkoutData,
      amountPaid: total
    });
    setShowCheckoutModal(true);
  };

  const confirmCheckout = async () => {
    try {
      const result = await checkout({
        paymentMethod: checkoutData.paymentMethod,
        amountPaid: checkoutData.amountPaid,
        clientId: checkoutData.clientId
      });

      if (result.success) {
        toast.success('Vente effectuée avec succès');
        setShowCheckoutModal(false);
        setCheckoutData({
          paymentMethod: 'cash',
          amountPaid: 0,
          clientId: null,
          clientName: '',
          clientPhone: ''
        });
      }
    } catch (error) {
      toast.error(error.error || 'Erreur lors de la vente');
    }
  };

  const calculateChange = () => {
    return Math.max(0, checkoutData.amountPaid - total);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'MAD'
    }).format(amount);
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-text-primary">Caisse enregistreuse</h1>
            <p className="text-text-muted">Vente rapide de produits</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm text-text-muted">Caisier</p>
              <p className="font-semibold text-text-primary">{user?.name}</p>
            </div>
            <div className="w-px h-10 bg-border-color"></div>
            <div className="text-right">
              <p className="text-sm text-text-muted">Date</p>
              <p className="font-semibold text-text-primary">{new Date().toLocaleDateString('fr-FR')}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Product Grid */}
        <div className="lg:col-span-2 space-y-4">
          {/* Search and Filters */}
          <div className="bg-card border border-border-color rounded-xl p-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-muted h-4 w-4" />
                <input
                  type="text"
                  placeholder="Rechercher un produit..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-background-card border border-border-color rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setActiveCategory('all')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${
                    activeCategory === 'all' 
                      ? 'bg-primary-500/20 border-primary-500/30 text-primary-400' 
                      : 'border-border-color text-text-muted hover:text-text-primary hover:border-text-muted'
                  }`}
                >
                  Tous
                </button>
                {categories.map(category => (
                  <button
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${
                      activeCategory === category 
                        ? 'bg-primary-500/20 border-primary-500/30 text-primary-400' 
                        : 'border-border-color text-text-muted hover:text-text-primary hover:border-text-muted'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Products Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {productsLoading ? (
              Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="bg-card border border-border-color rounded-xl p-4 animate-pulse">
                  <div className="h-24 bg-border-color rounded-lg mb-4"></div>
                  <div className="h-4 bg-border-color rounded-lg mb-2"></div>
                  <div className="h-3 bg-border-color rounded-lg w-3/4"></div>
                </div>
              ))
            ) : filteredProducts.length === 0 ? (
              <div className="col-span-full bg-card border border-border-color rounded-xl p-8 text-center">
                <Package className="h-12 w-12 text-text-muted mx-auto mb-4" />
                <p className="text-text-muted">Aucun produit trouvé</p>
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="mt-2 text-primary-400 hover:text-primary-300"
                  >
                    Réinitialiser la recherche
                  </button>
                )}
              </div>
            ) : (
              filteredProducts.map(product => (
                <div
                  key={product.id}
                  className="bg-card border border-border-color rounded-xl p-4 hover:shadow-loft transition-all duration-300 cursor-pointer group"
                  onClick={() => handleAddToCart(product)}
                >
                  <div className="aspect-square bg-background-secondary rounded-lg mb-3 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                    {product.image ? (
                      <img 
                        src={product.image} 
                        alt={product.name}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    ) : (
                      <Package className="h-12 w-12 text-text-muted" />
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="font-semibold text-text-primary group-hover:text-primary-400 transition-colors">
                      {product.name}
                    </h3>
                    <div className="flex items-center justify-between">
                      <span className="text-primary-400 font-bold text-lg">
                        {formatCurrency(product.price)}
                      </span>
                      <span className="text-xs text-text-muted bg-background-secondary px-2 py-1 rounded-full">
                        {product.category}
                      </span>
                    </div>
                    
                    {product.stock !== null && (
                      <div className="flex items-center justify-between text-xs">
                        <span className={`${
                          product.stock < 5 ? 'text-red-400' : 
                          product.stock < 10 ? 'text-yellow-400' : 'text-green-400'
                        }`}>
                          Stock: {product.stock}
                        </span>
                        {product.stock < 5 && (
                          <AlertCircle className="h-3 w-3 text-red-400" />
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Cart Sidebar */}
        <div className="space-y-4">
          {/* Cart Summary */}
          <div className="bg-card border border-border-color rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-text-primary">Panier</h2>
              {items.length > 0 && (
                <button
                  onClick={clearCart}
                  className="text-sm text-red-400 hover:text-red-300 transition-colors"
                >
                  Vider le panier
                </button>
              )}
            </div>

            {items.length === 0 ? (
              <div className="text-center py-8 text-text-muted">
                <ShoppingCart className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Votre panier est vide</p>
                <p className="text-sm mt-2">Ajoutez des produits pour commencer</p>
              </div>
            ) : (
              <div className="space-y-3 mb-4">
                {items.map(item => (
                  <div key={item.id} className="flex items-center justify-between bg-background-secondary rounded-lg p-3">
                    <div className="flex-1">
                      <p className="font-medium text-text-primary text-sm">{item.name}</p>
                      <p className="text-xs text-text-muted">{formatCurrency(item.price)} x {item.quantity}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="p-1 hover:bg-background-card rounded transition-colors"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="text-sm font-medium w-6 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-1 hover:bg-background-card rounded transition-colors"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="p-1 hover:bg-red-500/10 rounded transition-colors text-red-400"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Totals */}
            <div className="space-y-2 border-t border-border-color pt-4">
              <div className="flex justify-between text-text-muted">
                <span>Sous-total</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              
              {discount > 0 && (
                <div className="flex justify-between text-green-400">
                  <span>Réduction ({discount}%)</span>
                  <span>-{formatCurrency(discountAmount)}</span>
                </div>
              )}

              <div className="flex justify-between text-xl font-bold text-text-primary border-t border-border-color pt-2">
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>

            {/* Discount Input */}
            <div className="mt-4">
              <label className="block text-xs text-text-muted mb-2">Réduction (%)</label>
              <input
                type="number"
                value={discount}
                onChange={(e) => applyDiscount(parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-background-card border border-border-color rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-500"
                max="100"
              />
            </div>

            {/* Checkout Button */}
            <button
              onClick={handleCheckout}
              disabled={items.length === 0 || cartLoading}
              className="w-full mt-4 flex items-center justify-center space-x-2 bg-primary-500 hover:bg-primary-600 disabled:bg-gray-500 disabled:cursor-not-allowed text-white px-4 py-3 rounded-lg transition-colors shadow-lg hover:shadow-primary-500/25"
            >
              <CreditCard className="h-5 w-5" />
              <span>Procéder au paiement</span>
              <span className="ml-2 bg-white/20 px-2 py-1 rounded text-sm font-medium">
                {formatCurrency(total)}
              </span>
            </button>
          </div>

          {/* Quick Actions */}
          <div className="bg-card border border-border-color rounded-xl p-4">
            <h3 className="text-sm font-medium text-text-muted mb-3">Actions rapides</h3>
            <div className="space-y-2">
              <button
                onClick={() => setShowClientForm(!showClientForm)}
                className="w-full flex items-center space-x-3 px-3 py-2 text-text-muted hover:text-text-primary hover:bg-background-secondary rounded-lg transition-colors"
              >
                <User className="h-4 w-4" />
                <span>Ajouter client</span>
              </button>
              
              <button
                onClick={() => console.log('Print receipt')}
                disabled={items.length === 0}
                className="w-full flex items-center space-x-3 px-3 py-2 text-text-muted hover:text-text-primary hover:bg-background-secondary rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Receipt className="h-4 w-4" />
                <span>Imprimer ticket</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Checkout Modal */}
      {showCheckoutModal && (
        <CheckoutModal
          total={total}
          checkoutData={checkoutData}
          setCheckoutData={setCheckoutData}
          calculateChange={calculateChange}
          formatCurrency={formatCurrency}
          onConfirm={confirmCheckout}
          onCancel={() => setShowCheckoutModal(false)}
          loading={cartLoading}
        />
      )}

      {/* Client Form Modal */}
      {showClientForm && (
        <ClientFormModal
          onSave={(client) => {
            setCheckoutData({...checkoutData, clientId: client.id});
            setShowClientForm(false);
            toast.success('Client ajouté');
          }}
          onCancel={() => setShowClientForm(false)}
        />
      )}

      {/* Receipt Modal */}
      {receipt && (
        <ReceiptModal
          receipt={receipt}
          onClose={() => {/* Handle receipt close */}}
        />
      )}
    </div>
  );
};

// Checkout Modal Component
const CheckoutModal = ({ 
  total, 
  checkoutData, 
  setCheckoutData, 
  calculateChange, 
  formatCurrency, 
  onConfirm, 
  onCancel, 
  loading 
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-card border border-border-color rounded-xl p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-text-primary">Paiement</h2>
          <button onClick={onCancel} className="text-text-muted hover:text-text-primary">
            <span className="sr-only">Fermer</span>
            ✕
          </button>
        </div>

        <div className="space-y-4 mb-6">
          <div className="bg-background-secondary border border-border-color rounded-lg p-4">
            <div className="flex justify-between text-sm text-text-muted mb-2">
              <span>Total à payer</span>
              <span>{formatCurrency(total)}</span>
            </div>
            <div className="flex justify-between font-semibold">
              <span>Montant reçu</span>
              <input
                type="number"
                step="0.01"
                value={checkoutData.amountPaid}
                onChange={(e) => setCheckoutData({...checkoutData, amountPaid: parseFloat(e.target.value) || 0})}
                className="w-24 text-right bg-background-card border border-border-color rounded px-2 py-1 text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div className="flex justify-between text-green-400 mt-2 pt-2 border-t border-border-color">
              <span>Monnaie</span>
              <span>{formatCurrency(calculateChange())}</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-muted mb-2">Méthode de paiement</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setCheckoutData({...checkoutData, paymentMethod: 'cash'})}
                className={`p-3 rounded-lg border transition-colors ${
                  checkoutData.paymentMethod === 'cash' 
                    ? 'border-primary-500/50 bg-primary-500/10 text-primary-400' 
                    : 'border-border-color text-text-muted hover:text-text-primary'
                }`}
              >
                <DollarSign className="h-5 w-5 mx-auto mb-1" />
                <span className="text-xs">Espèces</span>
              </button>
              <button
                onClick={() => setCheckoutData({...checkoutData, paymentMethod: 'card'})}
                className={`p-3 rounded-lg border transition-colors ${
                  checkoutData.paymentMethod === 'card' 
                    ? 'border-primary-500/50 bg-primary-500/10 text-primary-400' 
                    : 'border-border-color text-text-muted hover:text-text-primary'
                }`}
              >
                <CreditCard className="h-5 w-5 mx-auto mb-1" />
                <span className="text-xs">Carte</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex space-x-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2 bg-background-secondary border border-border-color text-text-primary rounded-lg hover:bg-background-card transition-colors"
          >
            Annuler
          </button>
          <button
            onClick={onConfirm}
            disabled={loading || checkoutData.amountPaid < total}
            className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Traitement...' : 'Confirmer'}
          </button>
        </div>
      </div>
    </div>
  );
};

// Client Form Modal Component
const ClientFormModal = ({ onSave, onCancel }) => {
  const [clientData, setClientData] = useState({
    name: '',
    phone: '',
    email: '',
    notes: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    // Ici, vous appelleriez l'API pour créer le client
    const newClient = {
      id: Math.floor(Math.random() * 1000) + 1,
      ...clientData
    };
    onSave(newClient);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-card border border-border-color rounded-xl p-6 w-full max-w-md">
        <h2 className="text-lg font-semibold text-text-primary mb-4">Nouveau client</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-muted mb-2">Nom</label>
            <input
              type="text"
              value={clientData.name}
              onChange={(e) => setClientData({...clientData, name: e.target.value})}
              className="w-full px-3 py-2 bg-background-card border border-border-color rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-text-muted mb-2">Téléphone</label>
            <input
              type="tel"
              value={clientData.phone}
              onChange={(e) => setClientData({...clientData, phone: e.target.value})}
              className="w-full px-3 py-2 bg-background-card border border-border-color rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-text-muted mb-2">Email</label>
            <input
              type="email"
              value={clientData.email}
              onChange={(e) => setClientData({...clientData, email: e.target.value})}
              className="w-full px-3 py-2 bg-background-card border border-border-color rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-text-muted mb-2">Notes</label>
            <textarea
              value={clientData.notes}
              onChange={(e) => setClientData({...clientData, notes: e.target.value})}
              className="w-full px-3 py-2 bg-background-card border border-border-color rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-500"
              rows="3"
            />
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-4 py-2 bg-background-secondary border border-border-color text-text-primary rounded-lg hover:bg-background-card transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
            >
              Enregistrer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Receipt Modal Component
const ReceiptModal = ({ receipt, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-card border border-border-color rounded-xl p-6 w-full max-w-md">
        <div className="text-center mb-4">
          <CheckCircle className="h-12 w-12 text-green-400 mx-auto mb-2" />
          <h2 className="text-lg font-semibold text-text-primary">Vente réussie</h2>
        </div>
        
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-text-muted">Total</span>
            <span>{receipt.total} DH</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-muted">Payé</span>
            <span>{receipt.amountPaid} DH</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-muted">Monnaie</span>
            <span className="text-green-400">{receipt.change} DH</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-muted">Méthode</span>
            <span>{receipt.paymentMethod}</span>
          </div>
        </div>
        
        <button
          onClick={onClose}
          className="w-full mt-6 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
        >
          Fermer
        </button>
      </div>
    </div>
  );
};

export default POS;