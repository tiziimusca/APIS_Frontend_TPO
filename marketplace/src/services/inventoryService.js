import api from './api';

export const createInventory = (inventoryData) => {
  return api.post('/inventory', inventoryData)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al crear inventario:', err);
      throw err;
    });
};

export const getInventoryById = (id) => {
  return api.get(`/inventory/${id}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener inventario por ID:', err);
      throw err;
    });
};

export const getAllInventories = (page = 0, size = 10) => {
  return api.get(`/inventory?page=${page}&size=${size}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener todos los inventarios:', err);
      throw err;
    });
};

export const updateInventory = (id, inventoryData) => {
  return api.put(`/inventory/${id}`, inventoryData)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al actualizar inventario:', err);
      throw err;
    });
};

export const deleteInventory = (id) => {
  return api.delete(`/inventory/${id}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al eliminar inventario:', err);
      throw err;
    });
};

export const getInventoriesByUserId = (userId) => {
  return api.get(`/inventory/user/${userId}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener inventarios por usuario:', err);
      throw err;
    });
};

export const getInventoriesByStockAsc = () => {
  return api.get('/inventory/stock/asc')
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener inventarios por stock ascendente:', err);
      throw err;
    });
};

export const getInventoriesByStockDesc = () => {
  return api.get('/inventory/stock/desc')
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener inventarios por stock descendente:', err);
      throw err;
    });
};

export const getInventoryByUserAndProduct = (userId, productId) => {
  const token = localStorage.getItem("token");

  return api
    .get(`/inventory/user/${userId}/product/${productId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    .then((res) => res.data)
    .catch((err) => {
      console.error(
        "Error al obtener inventario por usuario y producto:",
        err
      );
      throw err;
    });
};


