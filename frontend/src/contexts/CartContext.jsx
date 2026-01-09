import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import api from '../services/api';
import { toast } from 'react-hot-toast';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState([]);
  const [discount, setDiscount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState(null);

  // Calculs du panier
  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discountAmount = (subtotal * discount) / 100;
  const total = Math.max(0, subtotal - discountAmount);

  // Charger le panier depuis localStorage au démarrage
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('loft_cart');
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        setItems(parsed.items || []);
        setDiscount(parsed.discount || 0);
      }
    } catch (error) {
      console.warn('Erreur lors du chargement du panier:', error);
    }
  }, []);

  // Sauvegarder dans localStorage à chaque changement
  useEffect(() => {
    try {
      localStorage.setItem('loft_cart', JSON.stringify({
        items,
        discount,
        timestamp: Date.now()
      }));
    } catch (error) {
      console.warn('Erreur lors de la sauvegarde du panier:', error);
    }
  }, [items, discount]);

  // Vérifier la disponibilité des items
  const checkAvailability = useCallback(async (productId, quantity = 1) => {
    try {
      const product = await api.get(`/products/${productId}`);
      if (!product.is_available) {
        return false;
      }
      if (product.stock !== null && product.stock < quantity) {
        return false;
      }
      return true;
    } catch (error) {
      console.error('Erreur lors de la vérification de disponibilité:', error);
      return false;
    }
  }, []);

  // Ajouter un item au panier
  const addItem = useCallback(async (product, quantity = 1) => {
    // Vérifier la disponibilité
    const isAvailable = await checkAvailability(product.id, quantity);
    if (!isAvailable) {
      toast.error('Produit indisponible ou stock insuffisant');
      return false;
    }

    setItems(prevItems => {
      const existingItem = prevItems.find(item => item.id === product.id);
      
      if (existingItem) {
        return prevItems.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        return [...prevItems, {
          id: product.id,
          name: product.name,
          price: product.price,
          quantity: quantity,
          category: product.category,
          image: product.image
        }];
      }
    });

    toast.success(`${product.name} ajouté au panier`);
    return true;
  }, [checkAvailability]);

  // Mettre à jour la quantité d'un item
  const updateQuantity = useCallback(async (itemId, quantity) => {
    if (quantity <= 0) {
      removeItem(itemId);
      return;
    }

    // Vérifier la disponibilité
    const item = items.find(item => item.id === itemId);
    if (!item) return;

    const isAvailable = await checkAvailability(itemId, quantity);
    if (!isAvailable) {
      toast.error('Stock insuffisant');
      return false;
    }

    setItems(prevItems => 
      prevItems.map(item =>
        item.id === itemId ? { ...item, quantity } : item
      )
    );

    return true;
  }, [items, checkAvailability]);

  // Supprimer un item du panier
  const removeItem = useCallback((itemId) => {
    setItems(prevItems => {
      const item = prevItems.find(item => item.id === itemId);
      const updatedItems = prevItems.filter(item => item.id !== itemId);
      if (item) {
        toast.success(`${item.name} supprimé du panier`);
      }
      return updatedItems;
    });
  }, []);

  // Vider le panier
  const clearCart = useCallback(() => {
    setItems([]);
    setDiscount(0);
    setReceipt(null);
    toast.success('Panier vidé');
  }, []);

  // Appliquer une remise
  const applyDiscount = useCallback((percentage) => {
    const validDiscount = Math.max(0, Math.min(100, percentage));
    setDiscount(validDiscount);
  }, []);

  // Obtenir un item par ID
  const getItem = useCallback((itemId) => {
    return items.find(item => item.id === itemId);
  }, [items]);

  // Vérifier si un item est dans le panier
  const hasItem = useCallback((itemId) => {
    return items.some(item => item.id === itemId);
  }, [items]);

  // Obtenir le nombre total d'items
  const getItemCount = useCallback(() => {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  }, [items]);

  // Obtenir le nombre d'items différents
  const getUniqueItemCount = useCallback(() => {
    return items.length;
  }, [items]);

  // Vérifier si le panier est vide
  const isEmpty = items.length === 0;

  // Procéder au paiement
  const checkout = useCallback(async (paymentData) => {
    if (isEmpty) {
      toast.error('Le panier est vide');
      return { success: false };
    }

    setLoading(true);
    try {
      const result = await saleAPI.createPOS({
        items: items.map(item => ({
          productId: item.id,
          quantity: item.quantity
        })),
        paymentMethod: paymentData.paymentMethod,
        amountPaid: paymentData.amountPaid,
        clientId: paymentData.clientId
      });

      if (result.success) {
        setReceipt(result);
        clearCart();
        toast.success('Vente effectuée avec succès');
        return { success: true, receipt: result };
      } else {
        toast.error(result.error || 'Erreur lors de la vente');
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error('Error during checkout:', error);
      toast.error(error.response?.data?.error || 'Erreur lors de la vente');
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  }, [items, clearCart]);

  // Obtenir le résumé du panier
  const getSummary = useCallback(() => {
    return {
      items,
      subtotal,
      discount,
      discountAmount,
      total,
      itemCount: getItemCount(),
      uniqueItemCount: getUniqueItemCount(),
      isEmpty
    };
  }, [items, subtotal, discount, discountAmount, total, getItemCount, getUniqueItemCount, isEmpty]);

  // Mettre à jour le stock après une vente
  const updateStockAfterSale = useCallback(async (saleItems) => {
    for (const item of saleItems) {
      try {
        await productAPI.updateStock(item.productId, -item.quantity);
      } catch (error) {
        console.error(`Erreur lors de la mise à jour du stock pour le produit ${item.productId}:`, error);
      }
    }
  }, []);

  // Charger un panier depuis localStorage
  const loadCart = useCallback(() => {
    try {
      const savedCart = localStorage.getItem('loft_cart');
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        setItems(parsed.items || []);
        setDiscount(parsed.discount || 0);
        return true;
      }
      return false;
    } catch (error) {
      console.warn('Erreur lors du chargement du panier:', error);
      return false;
    }
  }, []);

  // Sauvegarder le panier dans localStorage
  const saveCart = useCallback(() => {
    try {
      localStorage.setItem('loft_cart', JSON.stringify({
        items,
        discount,
        timestamp: Date.now()
      }));
      toast.success('Panier sauvegardé');
      return true;
    } catch (error) {
      console.warn('Erreur lors de la sauvegarde du panier:', error);
      toast.error('Erreur lors de la sauvegarde');
      return false;
    }
  }, [items, discount]);

  const value = {
    // État
    items,
    discount,
    subtotal,
    discountAmount,
    total,
    loading,
    receipt,
    
    // Calculs
    getItemCount,
    getUniqueItemCount,
    isEmpty,
    
    // Méthodes
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    applyDiscount,
    checkout,
    getSummary,
    getItem,
    hasItem,
    updateStockAfterSale,
    loadCart,
    saveCart,
    
    // Getters
    getItems: () => items,
    getDiscount: () => discount,
    getSubtotal: () => subtotal,
    getTotal: () => total,
    isLoading: loading,
    hasReceipt: !!receipt
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

// Hook utilitaire pour le panier
export const useCartUtils = () => {
  const { items, subtotal, total, discountAmount } = useCart();

  const getItemsByCategory = useCallback((category) => {
    return items.filter(item => item.category === category);
  }, [items]);

  const getCategoriesSummary = useCallback(() => {
    const categories = {};
    items.forEach(item => {
      if (!categories[item.category]) {
        categories[item.category] = {
          category: item.category,
          items: [],
          subtotal: 0,
          totalQuantity: 0
        };
      }
      categories[item.category].items.push(item);
      categories[item.category].subtotal += item.price * item.quantity;
      categories[item.category].totalQuantity += item.quantity;
    });
    return Object.values(categories);
  }, [items]);

  const getAverageItemPrice = useCallback(() => {
    if (items.length === 0) return 0;
    return subtotal / items.reduce((sum, item) => sum + item.quantity, 0);
  }, [items, subtotal]);

  const getMostExpensiveItem = useCallback(() => {
    if (items.length === 0) return null;
    return items.reduce((mostExpensive, item) => {
      const itemTotal = item.price * item.quantity;
      const currentTotal = mostExpensive.price * mostExpensive.quantity;
      return itemTotal > currentTotal ? item : mostExpensive;
    });
  }, [items]);

  const getCheapestItem = useCallback(() => {
    if (items.length === 0) return null;
    return items.reduce((cheapest, item) => {
      const itemTotal = item.price * item.quantity;
      const currentTotal = cheapest.price * cheapest.quantity;
      return itemTotal < currentTotal ? item : cheapest;
    });
  }, [items]);

  return {
    getItemsByCategory,
    getCategoriesSummary,
    getAverageItemPrice,
    getMostExpensiveItem,
    getCheapestItem,
    
    // Statistiques
    stats: {
      averageItemPrice: getAverageItemPrice(),
      mostExpensiveItem: getMostExpensiveItem(),
      cheapestItem: getCheapestItem(),
      categoriesCount: getCategoriesSummary().length
    }
  };
};

export default CartContext;