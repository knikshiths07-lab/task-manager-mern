/**
 * context/AuthContext.js — Global Authentication State
 * ======================================================
 * Provides login/logout/register functions and user state
 * to the entire app via React Context.
 * 
 * Usage in any component:
 *   const { user, login, logout } = useAuth();
 */

import React, { createContext, useContext, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

// Custom hook — cleaner way to use the context
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  // Load user from localStorage on first render (persists login across page refreshes)
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  // ── Register ────────────────────────────────────────────
  const register = async (username, email, password) => {
    const res = await api.post('/auth/register', { username, email, password });
    const { token, user: userData } = res.data;

    // Save to state and localStorage
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);

    return res.data;
  };

  // ── Login ───────────────────────────────────────────────
  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token, user: userData } = res.data;

    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);

    return res.data;
  };

  // ── Logout ──────────────────────────────────────────────
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
};
