import api from './api';

// ✅ POST /register
export const register = (userData) => {
  return api.post('api/v1/auth/register', userData)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al registrar usuario:', err);
      throw err;
    });
};

// ✅ POST /authenticate
export const authenticate = (credentials) => {
  return api.post('api/v1/auth/authenticate', credentials)
    .then(res => {
      if (res.data) {
        localStorage.setItem('token', res.data.access_token); // Guardar el JWT
      }
      return res.data;
    })
    .catch(err => {
      console.error('Error al autenticar usuario:', err);
      throw err;
    });
};
