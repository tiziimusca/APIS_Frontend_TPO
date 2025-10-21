import api from './api';

export const createFavourite = (favouriteData) => {
  return api.post('/favourites', favouriteData)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al crear favorito:', err);
      throw err;
    });
};

export const getFavouriteById = (id) => {
  return api.get(`/favourites/${id}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener favorito por ID:', err);
      throw err;
    });
};

export const getAllFavourites = (page = 0, size = 10) => {
  return api.get(`/favourites?page=${page}&size=${size}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener todos los favoritos:', err);
      throw err;
    });
};

export const deleteFavourite = (id) => {
  return api.delete(`/favourites/${id}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al eliminar favorito:', err);
      throw err;
    });
};

export const getFavouritesByUserId = (userId) => {
  return api.get(`/favourites/user/${userId}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener favoritos por usuario:', err);
      throw err;
    });
};
