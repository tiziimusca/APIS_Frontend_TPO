import { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { jwtDecode } from 'jwt-decode';
import { authenticate, register as registerUser } from '../services/authService';
import { logout as logoutAction } from '../redux/authSlice';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();

  useEffect(() => {
    // verifica si hay un token guardado
    const token = localStorage.getItem('token');
    if (token) {
      let decoded = {};
      try { decoded = jwtDecode(token) || {}; } catch {}
      setUser({ access_token: token, role: decoded.role || null, userId: decoded.sub || null });
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const data = await authenticate({ email, password });
      let decoded = {};
      if (data?.access_token) {
        try { decoded = jwtDecode(data.access_token) || {}; } catch {}
      }
      const enriched = { ...data, email, role: decoded.role || null, userId: decoded.sub || null };
      setUser(enriched);
      return enriched;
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
    dispatch(logoutAction());
    navigate('/');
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
