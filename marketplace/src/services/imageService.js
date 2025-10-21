import api from './api';

// ✅ POST /images → requiere envío de archivo (multipart/form-data)
export const createImage = (file, productId) => {
  const formData = new FormData();
  formData.append('file', file);
  if (productId !== undefined && productId !== null) {
    formData.append('productId', productId);
  }

  return api.post('/images', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
    .then(res => res.data)
    .catch(err => {
      console.error('Error al crear imagen:', err);
      throw err;
    });
};

// ✅ GET /images/{id}
export const getImageById = (id) => {
  return api.get(`/images/${id}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener imagen por ID:', err);
      throw err;
    });
};

// ✅ GET /images
export const getAllImages = (page = 0, size = 10) => {
  return api.get(`/images?page=${page}&size=${size}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener todas las imágenes:', err);
      throw err;
    });
};

// ✅ PUT /images/{id}
export const updateImage = (id, imageData) => {
  return api.put(`/images/${id}`, imageData)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al actualizar imagen:', err);
      throw err;
    });
};

// ✅ DELETE /images/{id}
export const deleteImage = (id) => {
  return api.delete(`/images/${id}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al eliminar imagen:', err);
      throw err;
    });
};
