import { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../lib/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authApi.getMe().then(r => setUser(r.data || r.user || null)).catch(() => setUser(null)).finally(() => setLoading(false));
  }, []);

  const login = async (credentials) => {
    const r = await authApi.login(credentials);
    if (r.token) localStorage.setItem('agrifuture_token', r.token);
    setUser(r.data || r.user);
    return r;
  };

  const register = async (data) => {
    const r = await authApi.register(data);
    if (r.token) localStorage.setItem('agrifuture_token', r.token);
    setUser(r.data || r.user);
    return r;
  };

  const logout = async () => {
    try { await authApi.logout(); } catch {}
    localStorage.removeItem('agrifuture_token');
    setUser(null);
  };

  const updateProfile = async (data) => {
    const r = await authApi.updateProfile(data);
    setUser(r.data || r.user);
    return r;
  };

  return (
    <AuthContext.Provider value={{
      user, loading,
      login, register, logout, updateProfile,
      isAuthenticated: !!user,
      isManager: ['manager', 'admin'].includes(user?.role),
      isAdmin: user?.role === 'admin',
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth outside AuthProvider');
  return ctx;
};
