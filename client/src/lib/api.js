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

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const publicAuthAttempt = /\/auth\/(login|register)(?:\?|$)/.test(error.config?.url || '');
    if (error.response?.status === 401 && !publicAuthAttempt) {
      window.dispatchEvent(new CustomEvent('taskflow:session-expired'));
    }
    return Promise.reject(error);
  },
);

export default api;
