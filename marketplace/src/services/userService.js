import api from './api';

// ✅ POST /users → no requiere JWT
export const createUser = (userData) => {
  return api.post('/users', userData)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al crear usuario:', err);
      throw err;
    });
};

// ✅ GET /users/{id} → requiere JWT
export const getUserById = (id) => {
  return api.get(`/users/${id}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener usuario:', err);
      throw err;
    });
};

// ✅ GET /users → requiere JWT y rol ADMIN
export const getAllUsers = (page = 0, size = 10) => {
  return api.get(`/users?page=${page}&size=${size}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener todos los usuarios:', err);
      throw err;
    });
};

// ✅ PUT /users/{id} → requiere JWT
export const updateUser = (id, userData) => {
  return api.put(`/users/${id}`, userData)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al actualizar usuario:', err);
      throw err;
    });
};

// ✅ PATCH /users/{id} → requiere JWT (actualización parcial)
export const patchUser = (id, userData) => {
  return api.patch(`/users/${id}`, userData)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al actualizar parcialmente usuario:', err);
      throw err;
    });
};

// ✅ DELETE /users/{id} → requiere JWT
export const deleteUser = (id) => {
  return api.delete(`/users/${id}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al eliminar usuario:', err);
      throw err;
    });
};