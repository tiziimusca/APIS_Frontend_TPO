import api from './api';

// ✅ POST /authors
export const createAuthor = (authorData) => {
  return api.post('/authors', authorData)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al crear autor:', err);
      throw err;
    });
};

// ✅ GET /authors/{id}
export const getAuthorById = (id) => {
  return api.get(`/authors/${id}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener autor por ID:', err);
      throw err;
    });
};

// ✅ GET /authors
export const getAllAuthors = (page = 0, size = 10) => {
  return api.get(`/authors?page=${page}&size=${size}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener todos los autores:', err);
      throw err;
    });
};

// ✅ PUT /authors/{id}
export const updateAuthor = (id, authorData) => {
  return api.put(`/authors/${id}`, authorData)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al actualizar autor:', err);
      throw err;
    });
};

// ✅ DELETE /authors/{id}
export const deleteAuthor = (id) => {
  return api.delete(`/authors/${id}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al eliminar autor:', err);
      throw err;
    });
};

// ✅ GET /authors/name/{name}
export const getAuthorByName = (name) => {
  return api.get(`/authors/name/${name}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener autor por nombre:', err);
      throw err;
    });
};

// ✅ GET /authors/nationality/{nationality}
export const getAuthorsByNationality = (nationality) => {
  return api.get(`/authors/nationality/${nationality}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener autores por nacionalidad:', err);
      throw err;
    });
};
