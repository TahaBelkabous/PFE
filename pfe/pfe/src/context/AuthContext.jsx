import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [bootstrapping, setBootstrapping] = useState(() => !!localStorage.getItem('token'));

  useEffect(() => {
    const stored = localStorage.getItem('token');
    if (!stored) {
      setBootstrapping(false);
      return;
    }

    api
      .get('/user')
      .then((res) => {
        setUser(res.data);
        setToken(stored);
      })
      .catch(() => {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
      })
      .finally(() => setBootstrapping(false));
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/login', { email, password });
    setToken(res.data.token);
    setUser(res.data.user);
    localStorage.setItem('token', res.data.token);
  };

  const logout = useCallback(async () => {
    const stored = localStorage.getItem('token');
    if (stored) {
      try {
        await api.post('/logout');
      } catch {
        /* ignore */
      }
    }
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, login, logout, bootstrapping }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
