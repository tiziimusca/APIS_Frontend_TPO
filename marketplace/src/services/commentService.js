import api from './api';

// ✅ POST /comments → no requiere JWT
export const createComment = (commentData) => {
  return api.post('/comments', commentData)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al crear comentario:', err);
      throw err;
    });
};

// ✅ GET /comments/{id}
export const getCommentById = (id) => {
  return api.get(`/comments/${id}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener comentario por ID:', err);
      throw err;
    });
};

// ✅ GET /comments
export const getAllComments = (page = 0, size = 10) => {
  return api.get(`/comments?page=${page}&size=${size}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener todos los comentarios:', err);
      throw err;
    });
};

// ✅ GET /comments/user/{userId}
export const getCommentsByUserId = (userId, page = 0, size = 10) => {
  return api.get(`/comments/user/${userId}?page=${page}&size=${size}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener comentarios del usuario:', err);
      throw err;
    });
};

// ✅ PUT /comments/{id} → requiere JWT
export const updateComment = (id, commentData) => {
  return api.put(`/comments/${id}`, commentData)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al actualizar comentario:', err);
      throw err;
    });
};

// ✅ DELETE /comments/{id} → no requiere JWT
export const deleteComment = (id) => {
  return api.delete(`/comments/${id}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al eliminar comentario:', err);
      throw err;
    });
};


export const getCommentsByPublicationId = (publicationId) => {
  return api.get(`/comments/publication/${publicationId}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener comentarios por ID de publicación:', err);
      throw err;
    });
};
