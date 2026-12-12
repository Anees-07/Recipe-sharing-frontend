import api from './api';

export const getFavorites = async () => {
  const response = await api.get('/api/favorites');
  return response.data;
};

export const addFavorite = async (recipeId) => {
  const response = await api.post(`/api/favorites/${recipeId}`);
  return response.data;
};

export const removeFavorite = async (recipeId) => {
  const response = await api.delete(`/api/favorites/${recipeId}`);
  return response.data;
};
