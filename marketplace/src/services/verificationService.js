import api from './api';

export const createVerification = (verificationData) => {
  return api.post('/verifications', verificationData)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al crear verificación:', err);
      throw err;
    });
};

export const getVerificationById = (id) => {
  return api.get(`/verifications/${id}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener verificación por ID:', err);
      throw err;
    });
};

export const getAllVerifications = (page = 0, size = 10) => {
  return api.get(`/verifications?page=${page}&size=${size}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener todas las verificaciones:', err);
      throw err;
    });
};

export const updateVerification = (id, verificationData) => {
  return api.put(`/verifications/${id}`, verificationData)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al actualizar verificación:', err);
      throw err;
    });
};

export const deleteVerification = (id) => {
  return api.delete(`/verifications/${id}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al eliminar verificación:', err);
      throw err;
    });
};
