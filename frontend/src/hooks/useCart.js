import { useState, useCallback, useEffect } from 'react';

/**
 * Hook personnalisé pour gérer un panier d'achat
 * @param {Object} options - Options de configuration
 * @param {Function} options.onUpdate - Callback lors de la mise à jour du panier
 * @param {number} options.maxItems - Nombre maximum d'items dans le panier
 * @param {boolean} options.enableLocalStorage - Activer la persistance localStorage
 * @returns {Object} État et méthodes du panier
 */
export const useCart = (options = {}) => {
  const {
    onUpdate,
    maxItems = 100,
    enableLocalStorage = true,
    localStorageKey = 'loft_cart'
  } = options;

  const [items, setItems] = useState([]);
  const [discount, setDiscount] = useState(0);
  const [loading, setLoading] = useState(false);

  // Charger le panier depuis localStorage au démarrage
  useEffect(() => {
    if (enableLocalStorage) {
      try {
        const savedCart = localStorage.getItem(localStorageKey);
        if (savedCart) {
          const parsed = JSON.parse(savedCart);
          setItems(parsed.items || []);
          setDiscount(parsed.discount || 0);
        }
      } catch (error) {
        console.warn('Erreur lors du chargement du panier:', error);
      }
    }
  }, [enableLocalStorage, localStorageKey]);

  // Sauvegarder dans localStorage à chaque changement
  useEffect(() => {
    if (enableLocalStorage) {
      try {
        localStorage.setItem(localStorageKey, JSON.stringify({
          items,
          discount,
          timestamp: Date.now()
        }));
      } catch (error) {
        console.warn('Erreur lors de la sauvegarde du panier:', error);
      }
    }
  }, [items, discount, enableLocalStorage, localStorageKey]);

  // Calculs du panier
  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discountAmount = (subtotal * discount) / 100;
  const total = Math.max(0, subtotal - discountAmount);

  // Vérifier la disponibilité des items
  const checkAvailability = useCallback((productId, quantity = 1) => {
    // Cette fonction devrait être implémentée selon votre logique de stock
    // Pour l'instant, on suppose que tout est disponible
    return true;
  }, []);

  // Ajouter un item au panier
  const addItem = useCallback((product, quantity = 1) => {
    if (items.length >= maxItems) {
      throw new Error(`Le panier ne peut contenir plus de ${maxItems} items`);
    }

    if (!checkAvailability(product.id, quantity)) {
      throw new Error('Produit indisponible');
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

    if (onUpdate) onUpdate();
  }, [items.length, maxItems, checkAvailability, onUpdate]);

  // Mettre à jour la quantité d'un item
  const updateQuantity = useCallback((itemId, quantity) => {
    if (quantity <= 0) {
      removeItem(itemId);
      return;
    }

    setItems(prevItems => {
      const item = prevItems.find(item => item.id === itemId);
      if (item && !checkAvailability(itemId, quantity)) {
        throw new Error('Stock insuffisant');
      }

      return prevItems.map(item =>
        item.id === itemId ? { ...item, quantity } : item
      );
    });

    if (onUpdate) onUpdate();
  }, [checkAvailability, onUpdate]);

  // Supprimer un item du panier
  const removeItem = useCallback((itemId) => {
    setItems(prevItems => prevItems.filter(item => item.id !== itemId));
    if (onUpdate) onUpdate();
  }, [onUpdate]);

  // Vider le panier
  const clearCart = useCallback(() => {
    setItems([]);
    setDiscount(0);
    if (onUpdate) onUpdate();
  }, [onUpdate]);

  // Appliquer une remise
  const applyDiscount = useCallback((percentage) => {
    const validDiscount = Math.max(0, Math.min(100, percentage));
    setDiscount(validDiscount);
    if (onUpdate) onUpdate();
  }, [onUpdate]);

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

  // Vérifier si le panier est plein
  const isFull = items.length >= maxItems;

  // Procéder au paiement
  const checkout = useCallback(async (paymentData) => {
    if (isEmpty) {
      throw new Error('Le panier est vide');
    }

    setLoading(true);
    try {
      // Ici, vous appellerez votre API de paiement
      // const response = await paymentAPI.processPayment({
      //   items,
      //   discount,
      //   paymentMethod: paymentData.method,
      //   amountPaid: paymentData.amount
      // });

      // Pour l'instant, on simule une réponse
      const response = {
        success: true,
        receipt: {
          items,
          subtotal,
          discountAmount,
          total,
          paymentMethod: paymentData.method,
          amountPaid: paymentData.amount,
          change: paymentData.amount - total
        }
      };

      // Vider le panier après paiement réussi
      if (response.success) {
        clearCart();
      }

      return response;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  }, [items, discount, subtotal, discountAmount, total, clearCart]);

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
      isEmpty,
      isFull
    };
  }, [items, subtotal, discount, discountAmount, total, getItemCount, getUniqueItemCount, isEmpty, isFull]);

  return {
    // État
    items,
    discount,
    subtotal,
    discountAmount,
    total,
    loading,
    
    // Calculs
    getItemCount,
    getUniqueItemCount,
    isEmpty,
    isFull,
    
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
    
    // Getters
    getItems: () => items,
    getDiscount: () => discount,
    getSubtotal: () => subtotal,
    getTotal: () => total,
    isLoading: loading
  };
};

/**
 * Hook pour gérer un panier avec validation de stock
 */
export const useStockCart = (stockService) => {
  const cart = useCart();

  const checkStock = useCallback(async (itemId, quantity) => {
    try {
      const available = await stockService.checkAvailability(itemId, quantity);
      return available;
    } catch (error) {
      console.error('Erreur lors de la vérification du stock:', error);
      return false;
    }
  }, [stockService]);

  const addItemWithStockCheck = useCallback(async (product, quantity = 1) => {
    const isAvailable = await checkStock(product.id, quantity);
    if (!isAvailable) {
      throw new Error('Stock insuffisant');
    }
    cart.addItem(product, quantity);
  }, [cart, checkStock]);

  const updateQuantityWithStockCheck = useCallback(async (itemId, quantity) => {
    const isAvailable = await checkStock(itemId, quantity);
    if (!isAvailable) {
      throw new Error('Stock insuffisant');
    }
    cart.updateQuantity(itemId, quantity);
  }, [cart, checkStock]);

  return {
    ...cart,
    addItem: addItemWithStockCheck,
    updateQuantity: updateQuantityWithStockCheck,
    checkStock
  };
};

/**
 * Hook pour gérer un panier avec historique
 */
export const useHistoryCart = () => {
  const cart = useCart();
  const [history, setHistory] = useState([]);

  const addToHistory = useCallback((action, data) => {
    const entry = {
      id: Date.now(),
      action,
      data,
      timestamp: new Date().toISOString()
    };
    setHistory(prev => [entry, ...prev.slice(0, 99)]); // Garder les 100 dernières entrées
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  const enhancedAddItem = useCallback((product, quantity) => {
    cart.addItem(product, quantity);
    addToHistory('ADD_ITEM', { product, quantity });
  }, [cart, addToHistory]);

  const enhancedRemoveItem = useCallback((itemId) => {
    const item = cart.getItem(itemId);
    cart.removeItem(itemId);
    addToHistory('REMOVE_ITEM', { item });
  }, [cart, addToHistory]);

  return {
    ...cart,
    history,
    addToHistory,
    clearHistory,
    addItem: enhancedAddItem,
    removeItem: enhancedRemoveItem
  };
};