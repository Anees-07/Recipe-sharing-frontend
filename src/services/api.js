import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token to every request if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('recipe_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Let Axios set the multipart boundary; a bare multipart type is rejected by Multer
    if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
      config.headers.delete('Content-Type');
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Global response error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired — clear local storage
      localStorage.removeItem('recipe_token');
      localStorage.removeItem('recipe_user');
    }
    return Promise.reject(error);
  }
);

export const API_BASE_URL = API_URL;
export default api;
