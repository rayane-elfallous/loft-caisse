import api from './api';

export const cartService = {
  async createCart() {
    try {
      const response = await api.post('/cart');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la création du panier');
    }
  },

  async getCart(cartId) {
    try {
      const response = await api.get(`/cart/${cartId}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la récupération du panier');
    }
  },

  async addItem(cartId, productId, quantity = 1) {
    try {
      const response = await api.post(`/cart/${cartId}/items`, {
        product_id: productId,
        quantity
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de l\'ajout au panier');
    }
  },

  async updateItem(cartId, itemId, quantity) {
    try {
      const response = await api.put(`/cart/${cartId}/items/${itemId}`, {
        quantity
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la mise à jour de l\'article');
    }
  },

  async removeItem(cartId, itemId) {
    try {
      await api.delete(`/cart/${cartId}/items/${itemId}`);
      return { success: true };
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la suppression de l\'article');
    }
  },

  async clearCart(cartId) {
    try {
      await api.delete(`/cart/${cartId}/items`);
      return { success: true };
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la vidange du panier');
    }
  },

  async applyDiscount(cartId, discount) {
    try {
      const response = await api.patch(`/cart/${cartId}/discount`, {
        discount
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de l\'application de la remise');
    }
  },

  async checkout(cartId, paymentData) {
    try {
      const response = await api.post(`/cart/${cartId}/checkout`, paymentData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors du paiement');
    }
  }
};