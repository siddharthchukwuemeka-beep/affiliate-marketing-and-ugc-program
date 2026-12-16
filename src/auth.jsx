import { createContext, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);
const ACCOUNT_KEY = 'northstar-demo-account';
const SESSION_KEY = 'northstar-demo-session';
const PENDING_EMAIL_KEY = 'northstar-pending-email';

function readDemoAccount() {
  try { return JSON.parse(localStorage.getItem(ACCOUNT_KEY) || 'null'); }
  catch { return null; }
}

export function AuthProvider({ children }) {
  const [account, setAccount] = useState(readDemoAccount);
  const [isAuthenticated, setIsAuthenticated] = useState(() => sessionStorage.getItem(SESSION_KEY) === 'active');

  const createAccount = profile => {
    const nextAccount = { ...profile, email: profile.email.trim().toLowerCase() };
    localStorage.setItem(ACCOUNT_KEY, JSON.stringify(nextAccount));
    sessionStorage.setItem(PENDING_EMAIL_KEY, nextAccount.email);
    setAccount(nextAccount);
    setIsAuthenticated(false);
    return nextAccount;
  };

  const login = email => {
    const savedAccount = readDemoAccount();
    if (!savedAccount || savedAccount.email !== email.trim().toLowerCase()) return false;
    sessionStorage.setItem(SESSION_KEY, 'active');
    sessionStorage.removeItem(PENDING_EMAIL_KEY);
    setAccount(savedAccount);
    setIsAuthenticated(true);
    return true;
  };

  const logout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setIsAuthenticated(false);
  };

  const value = useMemo(() => ({ account, isAuthenticated, createAccount, login, logout }), [account, isAuthenticated]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

export function getPendingEmail() {
  return sessionStorage.getItem(PENDING_EMAIL_KEY) || readDemoAccount()?.email || '';
}
