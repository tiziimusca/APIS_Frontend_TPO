import api from './api';

// ✅ POST /favourites → no requiere JWT
export const createFavourite = (favouriteData) => {
  return api.post('/favourites', favouriteData)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al crear favorito:', err);
      throw err;
    });
};

// ✅ GET /favourites/{id} → requiere JWT (validación de propietario o ADMIN)
export const getFavouriteById = (id) => {
  return api.get(`/favourites/${id}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener favorito por ID:', err);
      throw err;
    });
};

// ✅ GET /favourites → no requiere JWT
export const getAllFavourites = (page = 0, size = 10) => {
  return api.get(`/favourites?page=${page}&size=${size}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener todos los favoritos:', err);
      throw err;
    });
};

// ✅ DELETE /favourites/{id} → requiere JWT (validación de propietario o ADMIN)
export const deleteFavourite = (id) => {
  return api.delete(`/favourites/${id}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al eliminar favorito:', err);
      throw err;
    });
};

// ✅ GET /favourites/user/{userId} → no requiere JWT
export const getFavouritesByUserId = (userId) => {
  return api.get(`/favourites/user/${userId}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener favoritos por usuario:', err);
      throw err;
    });
};
