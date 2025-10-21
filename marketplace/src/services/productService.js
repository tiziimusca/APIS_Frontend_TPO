import api from './api';

export const createProduct = (productData) => {
  return api.post('/products', productData)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al crear producto:', err);
      throw err;
    });
};

export const getProductById = (id) => {
  return api.get(`/products/${id}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener producto por ID:', err);
      throw err;
    });
};

export const getAllProducts = (page = 0, size = 10) => {
  return api.get(`/products?page=${page}&size=${size}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener todos los productos:', err);
      throw err;
    });
};

export const updateProduct = (id, productData) => {
  return api.put(`/products/${id}`, productData)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al actualizar producto:', err);
      throw err;
    });
};

export const deleteProduct = (id) => {
  return api.delete(`/products/${id}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al eliminar producto:', err);
      throw err;
    });
};

export const getProductsByName = (productName) => {
  return api.get(`/products/search/${productName}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al buscar productos por nombre:', err);
      throw err;
    });
};

export const getProductsByDescription = (description) => {
  return api.get(`/products/search/description/${description}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al buscar productos por descripción:', err);
      throw err;
    });
};

export const getProductsByAuthor = (authorName) => {
  return api.get(`/products/search/author/${authorName}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al buscar productos por autor:', err);
      throw err;
    });
};

export const getProductsByCathegory = (cathegory) => {
  return api.get(`/products/search/cathegory/${cathegory}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al buscar productos por categoría:', err);
      throw err;
    });
};

export const getProductsByTechnic = (technic) => {
  return api.get(`/products/search/technic/${technic}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al buscar productos por técnica:', err);
      throw err;
    });
};

export const getProductsByCreationDate = (startDate, endDate) => {
  return api.get(`/products/search/creationDate?startDate=${startDate}&endDate=${endDate}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al buscar productos por fecha de creación:', err);
      throw err;
    });
};

export const getProductsByPictureState = (pictureState) => {
  return api.get(`/products/search/pictureState/${pictureState}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al buscar productos por estado de imagen:', err);
      throw err;
    });
};

export const patchProduct = (id, productData) => {
  return api.patch(`/products/${id}`, productData)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al actualizar producto:', err);
      throw err;
    });
};

export const getProductsByOwnerId = (ownerId) => {
  return api.get(`/products/owner/${ownerId}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener productos por dueño:', err);
      throw err;
    });
};