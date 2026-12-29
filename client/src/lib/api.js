import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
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
