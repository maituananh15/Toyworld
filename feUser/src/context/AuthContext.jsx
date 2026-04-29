import { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('tw_token');
    if (token) {
      authApi.getMe()
        .then(data => setUser({ ...data.user, loyaltyAccount: data.loyaltyAccount }))
        .catch(() => localStorage.removeItem('tw_token'))
        .finally(() => setLoading(false));
    } else { setLoading(false); }
  }, []);

  const login = async (email, password) => {
    try {
      const data = await authApi.login({ email, password });
      localStorage.setItem('tw_token', data.token);
      setUser({ ...data.user, loyaltyAccount: data.loyaltyAccount, avatar: '👤' });
      return { ok: true };
    } catch (err) { return { ok: false, error: err.message }; }
  };

  const register = async (formData) => {
    try {
      const data = await authApi.register({ fullName: formData.name, userName: formData.userName, email: formData.email, phone: formData.phone, password: formData.password });
      localStorage.setItem('tw_token', data.token);
      setUser({ ...data.user, avatar: '👤' });
      return { ok: true };
    } catch (err) { return { ok: false, error: err.message }; }
  };

  const logout = () => { localStorage.removeItem('tw_token'); setUser(null); };
  const updateProfile = (data) => setUser(prev => ({ ...prev, ...data }));

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
