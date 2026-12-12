import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getMyRecipes, deleteRecipe } from '../services/recipeService';
import { API_BASE_URL } from '../services/api';
import Spinner from '../components/Spinner';
import Toast from '../components/Toast';
import useToast from '../hooks/useToast';

const PLACEHOLDER_IMAGE = 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=600';

const CATEGORY_COLORS = {
  Breakfast: 'bg-yellow-100 text-yellow-700',
  Lunch: 'bg-green-100 text-green-700',
  Dinner: 'bg-blue-100 text-blue-700',
  Dessert: 'bg-pink-100 text-pink-700',
  Snack: 'bg-purple-100 text-purple-700',
  Other: 'bg-gray-100 text-gray-600',
};

const MyRecipes = () => {
  const navigate = useNavigate();
  const { toast, showToast, hideToast } = useToast();

  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const fetchMyRecipes = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await getMyRecipes();
        setRecipes(res.data || []);
      } catch (err) {
        setError('Failed to load your recipes. Please try again.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMyRecipes();
  }, []);

  const handleDelete = async (id, title) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${title}"? This action cannot be undone.`
    );
    if (!confirmed) return;

    setDeletingId(id);
    try {
      await deleteRecipe(id);
      setRecipes((prev) => prev.filter((r) => r._id !== id));
      showToast('Recipe deleted successfully', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete recipe', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="bg-cream min-h-screen">
      <div className="page-container">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">My Recipes</h1>
            <p className="text-gray-500 mt-1">Manage your culinary creations</p>
          </div>
          <Link to="/add-recipe" className="btn-primary flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Recipe
          </Link>
        </div>

        {/* Error */}
        {error && (
          <div className="text-center py-16">
            <p className="text-red-500 text-lg">{error}</p>
          </div>
        )}

        {/* Empty state */}
        {!error && recipes.length === 0 && (
          <div className="text-center py-20">
            <div className="text-7xl mb-4">📝</div>
            <h3 className="text-2xl font-bold text-gray-600 mb-2">No recipes yet</h3>
            <p className="text-gray-400 mb-8">You haven&apos;t added any recipes. Create your first one!</p>
            <Link to="/add-recipe" className="btn-primary inline-block">
              Add Your First Recipe
            </Link>
          </div>
        )}

        {/* Recipe list */}
        {recipes.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recipes.map((recipe) => {
              const imageUrl = recipe.image
                ? recipe.image.startsWith('http')
                  ? recipe.image
                  : `${API_BASE_URL}/uploads/${recipe.image}`
                : PLACEHOLDER_IMAGE;
              const categoryColor = CATEGORY_COLORS[recipe.category] || CATEGORY_COLORS.Other;

              return (
                <div key={recipe._id} className="card flex flex-col">
                  {/* Image */}
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={imageUrl}
                      alt={recipe.title}
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.src = PLACEHOLDER_IMAGE; }}
                    />
                    <span className={`absolute top-3 left-3 text-xs font-semibold px-2.5 py-1 rounded-full ${categoryColor}`}>
                      {recipe.category}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="p-4 flex flex-col flex-1">
                    <h3 className="font-bold text-gray-800 text-lg mb-1 line-clamp-2">{recipe.title}</h3>
                    <p className="text-gray-500 text-sm mb-4 line-clamp-2">{recipe.description}</p>

                    <div className="text-sm text-gray-400 mb-4 flex items-center gap-1">
                      <svg className="w-4 h-4 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {recipe.cookingTime} minutes
                    </div>

                    {/* Actions */}
                    <div className="mt-auto flex gap-2">
                      <Link
                        to={`/recipes/${recipe._id}`}
                        className="flex-1 text-center btn-secondary text-sm py-1.5"
                      >
                        View
                      </Link>
                      <button
                        onClick={() => navigate(`/edit-recipe/${recipe._id}`)}
                        className="flex-1 flex items-center justify-center gap-1 bg-orange-50 text-orange-600
                                   border border-orange-200 rounded-lg text-sm font-semibold py-1.5
                                   hover:bg-orange-100 transition"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(recipe._id, recipe.title)}
                        disabled={deletingId === recipe._id}
                        className="flex-1 flex items-center justify-center gap-1 bg-red-50 text-red-500
                                   border border-red-200 rounded-lg text-sm font-semibold py-1.5
                                   hover:bg-red-100 transition disabled:opacity-50"
                      >
                        {deletingId === recipe._id ? (
                          <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                          </svg>
                        ) : (
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        )}
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Toast message={toast.visible ? toast.message : ''} type={toast.type} onClose={hideToast} />
    </div>
  );
};

export default MyRecipes;
