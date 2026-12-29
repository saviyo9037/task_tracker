import axios from 'axios';
import { resolveApiBaseUrl } from './apiBaseUrl.js';

const api = axios.create({
  baseURL: resolveApiBaseUrl({
    isVercelBuild: import.meta.env.VERCEL,
    configuredBaseUrl: import.meta.env.VITE_API_BASE_URL,
  }),
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

function readCsrfCookie() {
  if (typeof document === 'undefined') return null;
  const value = document.cookie
    .split(';')
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith('taskflow_csrf='))
    ?.slice('taskflow_csrf='.length);
  if (!value) return null;
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}

api.interceptors.request.use((config) => {
  if (
    ['post', 'put', 'patch', 'delete'].includes(config.method?.toLowerCase())
  ) {
    const token = readCsrfCookie();
    if (token) config.headers.set('X-CSRF-Token', token);
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const publicAuthAttempt = /\/auth\/(login|register)(?:\?|$)/.test(
      error.config?.url || '',
    );
    if (error.response?.status === 401 && !publicAuthAttempt) {
      window.dispatchEvent(new CustomEvent('taskflow:session-expired'));
    }
    return Promise.reject(error);
  },
);

export default api;
