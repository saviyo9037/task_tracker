import { createContext, useContext, useEffect, useState } from 'react';
import api from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);

  useEffect(() => {
    api.get('/auth/me').then(({ data }) => setUser(data.data)).catch(() => setUser(null)).finally(() => setLoading(false));
    const handleSessionExpired = () => {
      setSessionExpired(true);
      setUser(null);
    };
    window.addEventListener('taskflow:session-expired', handleSessionExpired);
    return () => window.removeEventListener('taskflow:session-expired', handleSessionExpired);
  }, []);

  async function signIn(credentials) {
    const { data } = await api.post('/auth/login', credentials);
    setUser(data.data);
    setSessionExpired(false);
  }

  async function signUp(details) {
    const { confirmPassword: _confirmPassword, ...account } = details;
    const { data } = await api.post('/auth/register', account);
    setUser(data.data);
    setSessionExpired(false);
  }

  async function signOut() {
    await api.post('/auth/logout');
    setUser(null);
    setSessionExpired(false);
  }

  return <AuthContext.Provider value={{
    user, loading, sessionExpired, clearSessionExpired: () => setSessionExpired(false), signIn, signUp, signOut,
  }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
