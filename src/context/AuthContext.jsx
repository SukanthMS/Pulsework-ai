import { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../api/client';

const AuthContext = createContext(null);

// Provides current authenticated user state and auth actions across the app
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  useEffect(() => {
    async function loadSession() {
      try {
        const data = await apiRequest('/auth/me');
        setUser(data.user);
      } catch {
        setUser(null);
      } finally {
        setIsAuthLoading(false);
      }
    }

    loadSession();
  }, []);

  async function login(credentials) {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    setUser(data.user);
    return data.user;
  }

  async function register(details) {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(details),
    });
    setUser(data.user);
    return data.user;
  }

  async function logout() {
    await apiRequest('/auth/logout', { method: 'POST' });
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, isAuthLoading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
