/**
 * api/axios.js — Axios HTTP Client
 * =================================
 * Pre-configured axios instance that:
 * 1. Points to the backend API base URL
 * 2. Automatically attaches the JWT token to every request
 */

import axios from 'axios';

// Base URL for all API calls — uses React's proxy in dev (see client/package.json)
const api = axios.create({
  baseURL: '/api',
});

// ── Request Interceptor ───────────────────────────────────
// Runs before every request — injects the auth token if it exists
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── Response Interceptor ──────────────────────────────────
// If a 401 is returned, the token has expired → log the user out
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
