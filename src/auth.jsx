import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const AuthContext = createContext(null);
const API = '/api';
const PENDING_EMAIL_KEY = 'northstar-pending-email';

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
    credentials: 'include',
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export function AuthProvider({ children }) {
  const [account, setAccount] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiRequest('/auth/me')
      .then(data => { if (active) { setAccount(data.user); setIsAuthenticated(true); } })
      .catch(() => { if (active) { setAccount(null); setIsAuthenticated(false); } })
      .finally(() => { if (active) setAuthLoading(false); });
    return () => { active = false; };
  }, []);

  const createAccount = async profile => {
    const data = await apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(profile) });
    sessionStorage.setItem(PENDING_EMAIL_KEY, data.user.email);
    setAccount(data.user);
    setIsAuthenticated(false);
    return data.user;
  };

  const login = async (email, password) => {
    const data = await apiRequest('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    sessionStorage.removeItem(PENDING_EMAIL_KEY);
    setAccount(data.user);
    setIsAuthenticated(true);
    return true;
  };

  const logout = async () => {
    await apiRequest('/auth/logout', { method: 'POST', body: '{}' }).catch(() => {});
    setAccount(null);
    setIsAuthenticated(false);
  };

  const value = useMemo(() => ({ account, isAuthenticated, authLoading, createAccount, login, logout, apiRequest }), [account, isAuthenticated, authLoading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() { const context = useContext(AuthContext); if (!context) throw new Error('useAuth must be used within AuthProvider'); return context; }
export function getPendingEmail() { return sessionStorage.getItem(PENDING_EMAIL_KEY) || ''; }
export { apiRequest };
