import api from './api';

export const publicationService = {
  getAllPublications: async () => {
    const response = await api.get('/publications');
    return response.data;
  },

  getPublicationById: async (id) => {
    const response = await api.get(`/publications/${id}`);
    return response.data;
  },

  createPublication: async (publicationData) => {
    const response = await api.post('/publications', publicationData);
    return response.data;
  },

  updatePublication: async (id, publicationData) => {
    const response = await api.put(`/publications/${id}`, publicationData);
    return response.data;
  },

  deletePublication: async (id) => {
    const response = await api.delete(`/publications/${id}`);
    return response.data;
  },

  getPublicationsByProduct: async (productId) => {
    const response = await api.get(`/publications/product/${productId}`);
    return response.data;
  }
};
