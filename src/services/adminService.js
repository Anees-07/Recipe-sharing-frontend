import api from './api';

// ── Auth ─────────────────────────────────────
export const adminLogin = (data) => api.post('/api/admin/login', data).then(r => r.data);
export const adminRegister = (data) => api.post('/api/admin/register', data).then(r => r.data);

// ── Stats ────────────────────────────────────
export const getStats = () => api.get('/api/admin/stats').then(r => r.data);

// ── Users ────────────────────────────────────
export const getUsers = (params) => api.get('/api/admin/users', { params }).then(r => r.data);
export const getUserById = (id) => api.get(`/api/admin/users/${id}`).then(r => r.data);
export const updateUser = (id, data) => api.put(`/api/admin/users/${id}`, data).then(r => r.data);
export const deleteUser = (id) => api.delete(`/api/admin/users/${id}`).then(r => r.data);

// ── Recipes ──────────────────────────────────
export const getAdminRecipes = (params) => api.get('/api/admin/recipes', { params }).then(r => r.data);
export const adminDeleteRecipe = (id) => api.delete(`/api/admin/recipes/${id}`).then(r => r.data);
