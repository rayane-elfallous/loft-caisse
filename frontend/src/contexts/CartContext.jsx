import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { productAPI, saleAPI } from '../services/api';
import { toast } from 'react-hot-toast';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

const readSavedCart = () => {
  try {
    const saved = JSON.parse(localStorage.getItem('loft_cart')) || {};
    return { items: saved.items || [], discount: saved.discount || 0 };
  } catch (error) {
    console.warn('Erreur lors du chargement du panier:', error);
    return { items: [], discount: 0 };
  }
};

export const CartProvider = ({ children }) => {
  // Lu avant le premier affichage : la sauvegarde ci-dessous ne peut pas écraser le panier par un panier vide
  const [saved] = useState(readSavedCart);
  const [items, setItems] = useState(saved.items);
  const [discount, setDiscount] = useState(saved.discount);
  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState(null);

  // Calculs du panier
  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discountAmount = (subtotal * discount) / 100;
  const total = Math.max(0, subtotal - discountAmount);

  // Toujours à jour, même entre deux appuis plus rapides que l'affichage
  const latestItems = useRef(items);
  const changeItems = useCallback((change) => {
    latestItems.current = change(latestItems.current);
    setItems(latestItems.current);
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

  // Ajouter (ou retirer, si négatif) une quantité d'un produit
  const changeQuantity = useCallback(async (productId, delta) => {
    let product = null;
    if (delta > 0) {
      try {
        ({ product } = await productAPI.getById(productId));
      } catch (error) {
        toast.error(error.response?.data?.error || 'Produit impossible à vérifier');
        return false;
      }
    }

    // Quantité lue après la réponse du serveur, pour compter chaque appui
    const item = latestItems.current.find(({ id }) => id === productId);
    const quantity = (item?.quantity || 0) + delta;

    if (product && (!product.is_available || (product.stock !== null && product.stock < quantity))) {
      toast.error('Produit indisponible ou stock insuffisant');
      return false;
    }
    if (item && quantity <= 0) {
      changeItems(list => list.filter(({ id }) => id !== productId));
      toast.success(`${item.name} supprimé du panier`);
    } else if (item) {
      changeItems(list => list.map(entry => (entry.id === productId ? { ...entry, quantity } : entry)));
    } else if (product) {
      changeItems(list => [...list, {
        id: product.id,
        name: product.name,
        price: Number(product.price),
        quantity,
        category: product.category
      }]);
    }
    return true;
  }, [changeItems]);

  const addItem = useCallback((product, quantity = 1) => changeQuantity(product.id, quantity), [changeQuantity]);

  // Supprimer un item du panier
  const removeItem = useCallback((itemId) => {
    const item = latestItems.current.find(({ id }) => id === itemId);
    if (!item) return;
    changeItems(list => list.filter(({ id }) => id !== itemId));
    toast.success(`${item.name} supprimé du panier`);
  }, [changeItems]);

  // Vider le panier
  const clearCart = useCallback(() => {
    changeItems(() => []);
    setDiscount(0);
    setReceipt(null);
    toast.success('Panier vidé');
  }, [changeItems]);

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
        changeItems(() => []);
        setDiscount(0);
        setReceipt(result);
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
  }, [items, isEmpty, changeItems]);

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
    changeQuantity,
    removeItem,
    clearCart,
    applyDiscount,
    checkout,
    getSummary,
    getItem,
    hasItem,
    updateStockAfterSale,
    saveCart,
    closeReceipt: () => setReceipt(null),
    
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