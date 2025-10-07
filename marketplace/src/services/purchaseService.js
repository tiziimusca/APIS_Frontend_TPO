import api from './api';

export const purchaseService = {
  getAllPurchases: async () => {
    const response = await api.get('/purchases');
    return response.data;
  },

  getPurchaseById: async (id) => {
    const response = await api.get(`/purchases/${id}`);
    return response.data;
  },

  createPurchase: async (purchaseData) => {
    const response = await api.post('/purchases', purchaseData);
    return response.data;
  },

  updatePurchase: async (id, purchaseData) => {
    const response = await api.put(`/purchases/${id}`, purchaseData);
    return response.data;
  },

  getUserPurchases: async (userId) => {
    const response = await api.get(`/purchases/user/${userId}`);
    return response.data;
  }
};
