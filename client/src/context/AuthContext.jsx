import { createContext, useContext, useEffect, useState } from 'react';
import api from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/auth/me').then(({ data }) => setUser(data.data)).catch(() => setUser(null)).finally(() => setLoading(false));
    const handleSessionExpired = () => setUser(null);
    window.addEventListener('taskflow:session-expired', handleSessionExpired);
    return () => window.removeEventListener('taskflow:session-expired', handleSessionExpired);
  }, []);

  async function signIn(credentials) {
    const { data } = await api.post('/auth/login', credentials);
    setUser(data.data);
  }

  async function signUp(details) {
    const { data } = await api.post('/auth/register', details);
    setUser(data.data);
  }

  async function signOut() {
    await api.post('/auth/logout');
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
