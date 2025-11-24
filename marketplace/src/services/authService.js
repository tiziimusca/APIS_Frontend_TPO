import api from './api';

export const register = (userData) => {
  return api.post('api/v1/auth/register', userData)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al registrar usuario:', err);
      throw err;
    });
};

export const authenticate = (credentials) => {
  return api.post('api/v1/auth/authenticate', credentials)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al autenticar usuario:', err);
      throw err;
    });
};
