import { createContext, useContext, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('evijay_partner_user');
    return saved ? JSON.parse(saved) : null;
  });

  const loginWithOtp = async (mobile, otp) => {
    const { data } = await api.post('/auth/partner/verify-otp', { mobile, otp });
    localStorage.setItem('evijay_partner_token', data.data.token);
    localStorage.setItem('evijay_partner_user', JSON.stringify(data.data.user));
    setUser(data.data.user);
    return data.data.user;
  };

  const registerPartner = async (payload) => {
    const { data } = await api.post('/auth/partner/register', payload);
    localStorage.setItem('evijay_partner_token', data.data.token);
    localStorage.setItem('evijay_partner_user', JSON.stringify(data.data.user));
    setUser(data.data.user);
    return data.data.user;
  };

  const logout = async () => {
    try { await api.post('/auth/logout'); } catch {}
    localStorage.removeItem('evijay_partner_token');
    localStorage.removeItem('evijay_partner_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loginWithOtp, registerPartner, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

