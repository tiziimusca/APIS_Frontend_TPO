import { createContext, useContext, useState, useEffect } from 'react';
import { authenticate, register as registerUser } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Verificar si hay un token guardado al cargar la app
    const token = localStorage.getItem('token');
    if (token) {
      // Aquí podrías hacer una llamada para validar el token y obtener datos del usuario
      // Por ahora, asumimos que si hay token, está logueado
      // Alinear forma del objeto con la respuesta de authenticate (que expone access_token)
      setUser({ access_token: token }); // Puedes expandir esto con más datos del usuario
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const data = await authenticate({ email, password });
      // El token ya se guarda en localStorage en authService
      setUser({ ...data, email }); // Guardar datos del usuario
      return data;
    } catch (error) {
      throw error;
    }
  };

  const register = async (userData) => {
    try {
      const data = await registerUser(userData);
      return data;
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const updateUser = (userData) => {
    setUser(prev => ({ ...prev, ...userData }));
  };

  const value = {
    user,
    login,
    register,
    logout,
    updateUser,
    isAuthenticated: !!user,
    loading
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
