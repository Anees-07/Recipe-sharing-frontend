import api from './api';

export const getRecipes = async ({ search = '', category = '' } = {}) => {
  const params = {};
  if (search) params.search = search;
  if (category && category !== 'All') params.category = category;
  const response = await api.get('/api/recipes', { params });
  return response.data;
};

export const getRecipeById = async (id) => {
  const response = await api.get(`/api/recipes/${id}`);
  return response.data;
};

export const getMyRecipes = async () => {
  const response = await api.get('/api/recipes/user/my-recipes');
  return response.data;
};

export const createRecipe = async (formData) => {
  const response = await api.post('/api/recipes', formData);
  return response.data;
};

export const updateRecipe = async (id, formData) => {
  const response = await api.put(`/api/recipes/${id}`, formData);
  return response.data;
};

export const deleteRecipe = async (id) => {
  const response = await api.delete(`/api/recipes/${id}`);
  return response.data;
};
