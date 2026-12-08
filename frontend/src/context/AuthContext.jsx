import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);
const KEY = 'swiftparcel_auth';
const empty = { customer: null, token: null, role: null };

function loadInitial() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || empty;
  } catch {
    return empty;
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadInitial);

  const login = (customer, token) => {
    const next = { customer, token, role: customer.role };
    setAuth(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  };

  const logout = () => {
    setAuth(empty);
    localStorage.removeItem(KEY);
  };

  return <AuthContext.Provider value={{ ...auth, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);