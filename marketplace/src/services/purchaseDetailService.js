import api from './api';

// ✅ POST /purchase-details → no requiere JWT
export const createPurchaseDetail = (detailData) => {
  return api.post('/purchase-details', detailData)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al crear detalle de compra:', err);
      throw err;
    });
};

// ✅ GET /purchase-details/{id} → requiere JWT
export const getPurchaseDetailById = (id) => {
  return api.get(`/purchase-details/${id}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener detalle de compra por ID:', err);
      throw err;
    });
};

// ✅ GET /purchase-details → no requiere JWT
export const getAllPurchaseDetails = (page = 0, size = 10) => {
  return api.get(`/purchase-details?page=${page}&size=${size}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener todos los detalles de compra:', err);
      throw err;
    });
};

// ✅ PUT /purchase-details/{id} → requiere JWT
export const updatePurchaseDetail = (id, detailData) => {
  return api.put(`/purchase-details/${id}`, detailData)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al actualizar detalle de compra:', err);
      throw err;
    });
};

// ✅ DELETE /purchase-details/{id} → requiere JWT
export const deletePurchaseDetail = (id) => {
  return api.delete(`/purchase-details/${id}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al eliminar detalle de compra:', err);
      throw err;
    });
};

export const getPurchaseDetailsByUserId = (userId, page = 0, size = 10) => {
  return api.get(`/purchase-details/user/${userId}?page=${page}&size=${size}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener detalles de compra por usuario:', err);
      throw err;
    });
};