import axios from 'axios';
import { store } from '../redux/store';

const api = axios.create({
  baseURL: 'http://localhost:3000',
});

// Interceptor agrega JWT desde Redux (sin localStorage)
api.interceptors.request.use(
  (config) => {
    try {
      const token = store.getState()?.auth?.user?.access_token;
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {}
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
