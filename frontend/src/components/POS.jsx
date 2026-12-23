import React, { useState, useEffect } from 'react';
import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  Search,
  User,
  Package
} from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useProducts } from '../hooks/useProducts';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-hot-toast';
import { formatDH } from '../utils/format';
import { menuRank, productIcon } from '../utils/menu';
import { CheckoutModal, ClientFormModal, ReceiptModal } from './PaymentModals';

// « Latte (M) » et « Latte (L) » partagent une seule carte
const groupBySize = (products) => {
  const groups = new Map();
  for (const product of products) {
    const [, name, size] = product.name.match(/^(.*?)(?: \((M|L)\))?$/);
    const key = `${product.category}|${size ? name : product.id}`;
    if (!groups.has(key)) groups.set(key, { key, name, category: product.category, variants: [] });
    groups.get(key).variants.push({ product, size });
  }
  return [...groups.values()];
};

const capitalize = (text = '') => text.charAt(0).toUpperCase() + text.slice(1);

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
    checkout,
    loading: cartLoading,
    receipt,
    closeReceipt
  } = useCart();

  const { 
    products, 
    loading: productsLoading, 
    fetchProducts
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

  const availableProducts = products.filter(product => product.is_available);
  const categories = [...new Set(availableProducts.map(product => product.category).filter(Boolean))]
    .sort((a, b) => menuRank(a) - menuRank(b));

  const filteredProducts = availableProducts.filter(product => {
    const matchesCategory = activeCategory === 'all' || product.category === activeCategory;
    const matchesSearch = searchQuery === '' || 
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (product.category || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  }).sort((a, b) => menuRank(a.category) - menuRank(b.category) || a.id - b.id);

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
        clientId: checkoutData.clientId || undefined
      });

      if (result.success) {
        fetchProducts(); // stock à jour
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

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-text-primary">Caisse</h1>
          <p className="text-sm text-text-muted">
            {capitalize(new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }))}
          </p>
        </div>
        <button
          onClick={() => setShowClientForm(true)}
          className="flex items-center gap-2 px-4 py-3 rounded-lg border border-border-color text-sm font-medium text-text-primary hover:border-primary-500 hover:text-primary-400 transition-colors"
        >
          <User className="h-4 w-4" />
          Nouveau client
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        <div className="xl:col-span-2 space-y-4">
          {/* Search and Filters */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted h-5 w-5 pointer-events-none" />
            <input
              type="search"
              aria-label="Rechercher un produit"
              placeholder="Rechercher un produit..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-background-secondary border border-border-color rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/30"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {['all', ...categories].map(category => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                aria-pressed={activeCategory === category}
                className={`px-4 py-2.5 rounded-full text-sm font-medium border transition-colors ${
                  activeCategory === category
                    ? 'bg-primary-500 border-primary-500 text-background-primary'
                    : 'border-border-color text-text-muted hover:text-text-primary hover:border-primary-500'
                }`}
              >
                {category === 'all' ? 'Tous' : capitalize(category)}
              </button>
            ))}
          </div>

          {/* Products Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
            {productsLoading && products.length === 0 ? (
              Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="h-40 bg-card rounded-xl animate-pulse" />
              ))
            ) : filteredProducts.length === 0 ? (
              <div className="col-span-full bg-card border border-border-color rounded-xl p-8 text-center">
                <Package className="h-10 w-10 text-text-muted mx-auto mb-3" />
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
              groupBySize(filteredProducts).map(({ key, name, variants }) => {
                const [{ product }] = variants;
                const Icon = productIcon(product);
                return (
                  <div
                    key={key}
                    className="flex flex-col bg-card border border-border-color rounded-xl p-3 sm:p-4"
                  >
                    <div className="flex items-center gap-3 mb-4">
                      {product.image_url ? (
                        <img src={product.image_url} alt="" className="h-10 w-10 shrink-0 object-cover rounded-lg" />
                      ) : (
                        <span className="h-10 w-10 shrink-0 flex items-center justify-center rounded-lg bg-background-secondary text-primary-400">
                          <Icon className="h-5 w-5" />
                        </span>
                      )}
                      <h3 className="font-semibold leading-tight text-text-primary">{name}</h3>
                    </div>

                    <div className="mt-auto flex gap-2">
                      {variants.map(({ product: variant, size }) => (
                        <button
                          key={variant.id}
                          type="button"
                          disabled={variant.stock === 0}
                          onClick={() => handleAddToCart(variant)}
                          aria-label={`Ajouter ${variant.name} au panier, ${Number(variant.price)} DH`}
                          className="flex-1 min-h-[3rem] px-2 py-2 rounded-lg border border-border-color bg-background-secondary transition-colors hover:border-primary-500 active:bg-primary-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {size && <span className="block text-xs text-text-muted">{size}</span>}
                          <span className="block font-bold whitespace-nowrap text-primary-400">{Number(variant.price)} DH</span>
                          {variant.stock !== null && (
                            <span className={`block text-xs ${
                              variant.stock < 5 ? 'text-red-400' :
                              variant.stock < 10 ? 'text-yellow-400' : 'text-text-muted'
                            }`}>
                              {variant.stock === 0 ? 'Épuisé' : `Stock : ${variant.stock}`}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Cart */}
        <section id="panier" aria-label="Panier" className="scroll-mt-20 xl:sticky xl:top-8 bg-card border border-border-color rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-text-primary">
              Panier{itemCount > 0 && <span className="text-text-muted font-normal"> ({itemCount})</span>}
            </h2>
            {items.length > 0 && (
              <button
                onClick={clearCart}
                className="py-2 text-sm text-red-400 hover:text-red-300 transition-colors"
              >
                Vider
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <div className="text-center py-8 text-text-muted">
              <ShoppingCart className="h-10 w-10 mx-auto mb-3 opacity-50" />
              <p>Votre panier est vide</p>
              <p className="text-sm mt-1">Touchez un produit pour l'ajouter</p>
            </div>
          ) : (
            <ul className="mb-4 divide-y divide-border-color">
              {items.map(item => (
                <li key={item.id} className="py-3">
                  <div className="flex justify-between gap-3">
                    <span className="font-medium text-text-primary">{item.name}</span>
                    <span className="font-semibold whitespace-nowrap">{formatDH(item.price * item.quantity)}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center rounded-lg bg-background-secondary">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        aria-label={`Retirer un ${item.name}`}
                        className="h-10 w-10 flex items-center justify-center rounded-lg hover:text-primary-400"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-7 text-center font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        aria-label={`Ajouter un ${item.name}`}
                        className="h-10 w-10 flex items-center justify-center rounded-lg hover:text-primary-400"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      aria-label={`Supprimer ${item.name}`}
                      className="h-10 w-10 flex items-center justify-center rounded-lg text-text-muted hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="flex justify-between items-baseline border-t border-border-color pt-4">
            <span className="text-text-muted">Total</span>
            <span className="font-display text-3xl font-bold text-text-primary">{formatDH(total)}</span>
          </div>

          <button
            onClick={handleCheckout}
            disabled={items.length === 0 || cartLoading}
            className="w-full mt-4 flex items-center justify-center gap-2 bg-primary-500 hover:bg-primary-400 disabled:opacity-40 disabled:cursor-not-allowed text-background-primary font-semibold px-4 py-4 rounded-lg transition-colors"
          >
            <CreditCard className="h-5 w-5" />
            Encaisser
          </button>
        </section>
      </div>

      {/* Raccourci vers le panier sur petit écran */}
      {itemCount > 0 && (
        <button
          onClick={() => document.getElementById('panier').scrollIntoView({ behavior: 'smooth' })}
          className="xl:hidden fixed left-4 right-4 bottom-20 lg:left-64 lg:bottom-4 z-30 flex items-center justify-between bg-primary-500 text-background-primary font-semibold px-5 py-3 rounded-xl shadow-loft"
        >
          <span>Voir le panier ({itemCount})</span>
          <span>{formatDH(total)}</span>
        </button>
      )}

      {/* Checkout Modal */}
      {showCheckoutModal && (
        <CheckoutModal
          total={total}
          checkoutData={checkoutData}
          setCheckoutData={setCheckoutData}
          calculateChange={calculateChange}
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
          onClose={closeReceipt}
        />
      )}
    </div>
  );
};

export default POS;