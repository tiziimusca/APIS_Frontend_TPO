import api from './api';

// ✅ POST /purchases → no requiere JWT
export const createPurchase = (purchaseData) => {
  return api.post('/purchases', purchaseData)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al crear compra:', err);
      throw err;
    });
};

// ✅ GET /purchases/{id} → requiere JWT
export const getPurchaseById = (id) => {
  return api.get(`/purchases/${id}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener compra por ID:', err);
      throw err;
    });
};

// ✅ GET /purchases → no requiere JWT
export const getAllPurchases = (page = 0, size = 10) => {
  return api.get(`/purchases?page=${page}&size=${size}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener todas las compras:', err);
      throw err;
    });
};

// ✅ PUT /purchases/{id} → requiere JWT
export const updatePurchase = (id, purchaseData) => {
  return api.put(`/purchases/${id}`, purchaseData)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al actualizar compra:', err);
      throw err;
    });
};

// ✅ DELETE /purchases/{id} → requiere JWT
export const deletePurchase = (id) => {
  return api.delete(`/purchases/${id}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al eliminar compra:', err);
      throw err;
    });
};

// ✅ GET /purchases/user/{userId} → no requiere JWT
export const getPurchasesByUserId = (userId) => {
  return api.get(`/purchases/user/${userId}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener compras por usuario:', err);
      throw err;
    });
};

// ✅ GET /purchases/state/{state} → no requiere JWT
export const getPurchasesByState = (state) => {
  return api.get(`/purchases/state/${state}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener compras por estado:', err);
      throw err;
    });
};
