import { useState, useEffect, useCallback } from 'react';
import { productAPI } from '../services/api';
import { toast } from 'react-hot-toast';

/**
 * Hook personnalisé pour gérer les produits
 * @param {Object} options - Options de configuration
 * @returns {Object} État et méthodes des produits
 */
export const useProducts = (options = {}) => {
  const {
    autoRefresh = true,
    refreshInterval = 60000, // 1 minute
    enableSearch = true,
    enableFilters = true
  } = options;

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState(null);

  // Filtres et recherche
  const [filters, setFilters] = useState({
    category: '',
    available: true,
    search: '',
    limit: 50,
    offset: 0
  });

  // Charger les produits
  const fetchProducts = useCallback(async (newFilters = filters) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await productAPI.getAll(newFilters);
      setProducts(data.products || []);
    } catch (error) {
      console.error('Error fetching products:', error);
      setError(error.message);
      toast.error('Erreur lors du chargement des produits');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Charger les catégories
  const fetchCategories = useCallback(async () => {
    try {
      const data = await productAPI.getCategories();
      setCategories(data.categories || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  }, []);

  // Charger les statistiques
  const fetchStats = useCallback(async () => {
    try {
      const data = await productAPI.getStats();
      setStats(data.stats);
    } catch (error) {
      console.error('Error fetching product stats:', error);
    }
  }, []);

  // Créer un produit
  const createProduct = useCallback(async (productData) => {
    try {
      setLoading(true);
      const result = await productAPI.create(productData);
      toast.success('Produit créé avec succès');
      await fetchProducts();
      return result;
    } catch (error) {
      console.error('Error creating product:', error);
      toast.error(error.response?.data?.error || 'Erreur lors de la création du produit');
      throw error;
    } finally {
      setLoading(false);
    }
  }, [fetchProducts]);

  // Mettre à jour un produit
  const updateProduct = useCallback(async (productId, productData) => {
    try {
      setLoading(true);
      const result = await productAPI.update(productId, productData);
      toast.success('Produit mis à jour avec succès');
      await fetchProducts();
      return result;
    } catch (error) {
      console.error('Error updating product:', error);
      toast.error(error.response?.data?.error || 'Erreur lors de la mise à jour du produit');
      throw error;
    } finally {
      setLoading(false);
    }
  }, [fetchProducts]);

  // Supprimer un produit (désactiver)
  const deleteProduct = useCallback(async (productId) => {
    try {
      setLoading(true);
      const result = await productAPI.delete(productId);
      toast.success('Produit désactivé avec succès');
      await fetchProducts();
      return result;
    } catch (error) {
      console.error('Error deleting product:', error);
      toast.error(error.response?.data?.error || 'Erreur lors de la suppression du produit');
      throw error;
    } finally {
      setLoading(false);
    }
  }, [fetchProducts]);

  // Activer/désactiver un produit
  const toggleProductAvailability = useCallback(async (productId, isAvailable) => {
    try {
      const result = await productAPI.toggleAvailability(productId, isAvailable);
      toast.success(isAvailable ? 'Produit activé' : 'Produit désactivé');
      await fetchProducts();
      return result;
    } catch (error) {
      console.error('Error toggling product availability:', error);
      toast.error('Erreur lors de la modification de la disponibilité');
      throw error;
    }
  }, [fetchProducts]);

  // Mettre à jour le stock
  const updateStock = useCallback(async (productId, quantity) => {
    try {
      const result = await productAPI.updateStock(productId, quantity);
      toast.success('Stock mis à jour');
      await fetchProducts();
      return result;
    } catch (error) {
      console.error('Error updating stock:', error);
      toast.error(error.response?.data?.error || 'Erreur lors de la mise à jour du stock');
      throw error;
    }
  }, [fetchProducts]);

  // Rechercher des produits
  const searchProducts = useCallback(async (query) => {
    if (!enableSearch || !query || query.length < 2) {
      return [];
    }
    
    try {
      const data = await productAPI.search(query);
      return data.products || [];
    } catch (error) {
      console.error('Error searching products:', error);
      return [];
    }
  }, [enableSearch]);

  // Obtenir un produit par ID
  const getProductById = useCallback((productId) => {
    return products.find(product => product.id === productId);
  }, [products]);

  // Obtenir les produits par catégorie
  const getProductsByCategory = useCallback((category) => {
    return products.filter(product => product.category === category);
  }, [products]);

  // Obtenir les produits disponibles
  const getAvailableProducts = useCallback(() => {
    return products.filter(product => product.is_available);
  }, [products]);

  // Obtenir les produits indisponibles
  const getUnavailableProducts = useCallback(() => {
    return products.filter(product => !product.is_available);
  }, [products]);

  // Obtenir les produits en stock faible
  const getLowStockProducts = useCallback(() => {
    return products.filter(product => 
      product.stock !== null && product.stock < 10 && product.is_available
    );
  }, [products]);

  // Obtenir les produits épuisés
  const getOutOfStockProducts = useCallback(() => {
    return products.filter(product => 
      product.stock === 0 && product.is_available
    );
  }, [products]);

  // Compter les produits par statut
  const getProductCounts = useCallback(() => {
    const total = products.length;
    const available = getAvailableProducts().length;
    const unavailable = getUnavailableProducts().length;
    const lowStock = getLowStockProducts().length;
    const outOfStock = getOutOfStockProducts().length;

    return {
      total,
      available,
      unavailable,
      lowStock,
      outOfStock
    };
  }, [products, getAvailableProducts, getUnavailableProducts, getLowStockProducts, getOutOfStockProducts]);

  // Filtrer les produits
  const applyFilters = useCallback((newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  // Réinitialiser les filtres
  const resetFilters = useCallback(() => {
    setFilters({
      category: '',
      available: true,
      search: '',
      limit: 50,
      offset: 0
    });
  }, []);

  // Rafraîchissement automatique
  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchStats();
    
    if (autoRefresh) {
      const interval = setInterval(() => {
        fetchProducts();
        fetchStats();
      }, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [fetchProducts, fetchCategories, fetchStats, autoRefresh, refreshInterval]);

  return {
    // État
    products,
    loading,
    error,
    categories,
    stats,
    filters,
    
    // Compteurs
    productCounts: getProductCounts(),
    
    // Méthodes
    fetchProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    toggleProductAvailability,
    updateStock,
    searchProducts,
    applyFilters,
    resetFilters,
    
    // Getters
    getProductById,
    getProductsByCategory,
    getAvailableProducts,
    getUnavailableProducts,
    getLowStockProducts,
    getOutOfStockProducts,
    getProductCounts,
    
    // Actions rapides
    activateProduct: (productId) => toggleProductAvailability(productId, true),
    deactivateProduct: (productId) => toggleProductAvailability(productId, false),
    incrementStock: (productId, quantity = 1) => updateStock(productId, quantity),
    decrementStock: (productId, quantity = 1) => updateStock(productId, -quantity),
    
    // État global
    hasProducts: products.length > 0,
    hasAvailableProducts: getAvailableProducts().length > 0,
    hasLowStock: getLowStockProducts().length > 0,
    hasOutOfStock: getOutOfStockProducts().length > 0
  };
};

/**
 * Hook pour gérer un produit spécifique
 */
export const useProduct = (productId) => {
  const { 
    products, 
    updateProduct, 
    deleteProduct,
    toggleProductAvailability,
    updateStock,
    loading 
  } = useProducts();

  const product = products.find(p => p.id === productId);

  const update = useCallback(async (productData) => {
    return await updateProduct(productId, productData);
  }, [updateProduct, productId]);

  const remove = useCallback(async () => {
    return await deleteProduct(productId);
  }, [deleteProduct, productId]);

  const toggleAvailability = useCallback(async (isAvailable) => {
    return await toggleProductAvailability(productId, isAvailable);
  }, [toggleProductAvailability, productId]);

  const updateStockQuantity = useCallback(async (quantity) => {
    return await updateStock(productId, quantity);
  }, [updateStock, productId]);

  return {
    product,
    loading,
    
    // Actions
    update,
    remove,
    toggleAvailability,
    updateStock: updateStockQuantity,
    
    // État
    isAvailable: product?.is_available || false,
    isUnavailable: !product?.is_available,
    hasStock: product?.stock > 0,
    isLowStock: product?.stock > 0 && product?.stock < 10,
    isOutOfStock: product?.stock === 0,
    
    // Données formatées
    formattedPrice: product ? new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'MAD'
    }).format(product.price) : '0,00 DH'
  };
};

/**
 * Hook pour gérer le stock des produits
 */
export const useProductStock = () => {
  const { products, updateStock, loading } = useProducts();

  const updateMultipleStocks = useCallback(async (stockUpdates) => {
    const results = [];
    
    for (const { productId, quantity } of stockUpdates) {
      try {
        const result = await updateStock(productId, quantity);
        results.push({ productId, success: true, result });
      } catch (error) {
        results.push({ productId, success: false, error: error.message });
      }
    }
    
    return results;
  }, [updateStock]);

  const getStockAlerts = useCallback(() => {
    return products
      .filter(product => product.is_available && product.stock !== null)
      .filter(product => product.stock < 5)
      .sort((a, b) => a.stock - b.stock);
  }, [products]);

  const getReorderSuggestions = useCallback(() => {
    return products
      .filter(product => product.is_available && product.stock !== null)
      .filter(product => product.stock < 10)
      .map(product => ({
        ...product,
        suggestedOrder: Math.max(20 - product.stock, 5) // Commander minimum 5, jusqu'à 20 en stock
      }));
  }, [products]);

  return {
    products,
    loading,
    updateStock,
    updateMultipleStocks,
    getStockAlerts,
    getReorderSuggestions,
    
    // Compteurs
    lowStockCount: getStockAlerts().length,
    needsReorderCount: getReorderSuggestions().length
  };
};