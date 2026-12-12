import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getFavorites, removeFavorite } from '../services/favoriteService';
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

const Favorites = () => {
  const { toast, showToast, hideToast } = useToast();

  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [removingId, setRemovingId] = useState(null);

  useEffect(() => {
    const fetchFavorites = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await getFavorites();
        setFavorites(res.data || []);
      } catch (err) {
        setError('Failed to load favorites. Please try again.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchFavorites();
  }, []);

  const handleRemove = async (recipeId, recipeTitle) => {
    setRemovingId(recipeId);
    try {
      await removeFavorite(recipeId);
      setFavorites((prev) => prev.filter((fav) => {
        const favRecipeId = fav.recipeId?._id || fav.recipeId;
        return favRecipeId !== recipeId;
      }));
      showToast(`"${recipeTitle}" removed from favorites`, 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to remove favorite', 'error');
    } finally {
      setRemovingId(null);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="bg-cream min-h-screen">
      <div className="page-container">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">My Favorites</h1>
          <p className="text-gray-500 mt-1">Recipes you&apos;ve saved to revisit later</p>
        </div>

        {/* Error */}
        {error && (
          <div className="text-center py-16">
            <p className="text-red-500 text-lg">{error}</p>
          </div>
        )}

        {/* Empty state */}
        {!error && favorites.length === 0 && (
          <div className="text-center py-20">
            <div className="text-7xl mb-4">❤️</div>
            <h3 className="text-2xl font-bold text-gray-600 mb-2">No favorites yet</h3>
            <p className="text-gray-400 mb-8">
              Browse recipes and click the heart icon to save your favorites here.
            </p>
            <Link to="/" className="btn-primary inline-block">
              Browse Recipes
            </Link>
          </div>
        )}

        {/* Favorites Grid */}
        {favorites.length > 0 && (
          <>
            <p className="text-gray-400 text-sm mb-6">
              {favorites.length} saved recipe{favorites.length !== 1 ? 's' : ''}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {favorites.map((fav) => {
                const recipe = fav.recipeId;
                if (!recipe) return null;

                const recipeId = recipe._id;
                const imageUrl = recipe.image
                  ? recipe.image.startsWith('http')
                    ? recipe.image
                    : `${API_BASE_URL}/uploads/${recipe.image}`
                  : PLACEHOLDER_IMAGE;
                const categoryColor = CATEGORY_COLORS[recipe.category] || CATEGORY_COLORS.Other;

                return (
                  <div key={fav._id} className="card flex flex-col">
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
                      {/* Remove button overlay */}
                      <button
                        onClick={() => handleRemove(recipeId, recipe.title)}
                        disabled={removingId === recipeId}
                        title="Remove from favorites"
                        className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center
                                   bg-white/90 rounded-full text-red-500 hover:bg-red-500 hover:text-white
                                   shadow transition disabled:opacity-50"
                      >
                        {removingId === recipeId ? (
                          <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                          </svg>
                        ) : (
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                          </svg>
                        )}
                      </button>
                    </div>

                    {/* Content */}
                    <div className="p-4 flex flex-col flex-1">
                      <h3 className="font-bold text-gray-800 text-lg mb-1 line-clamp-2">{recipe.title}</h3>
                      <p className="text-gray-500 text-sm mb-3 line-clamp-2">{recipe.description}</p>

                      <div className="flex items-center justify-between mt-auto">
                        <span className="text-sm text-gray-400 flex items-center gap-1">
                          <svg className="w-4 h-4 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          {recipe.cookingTime} min
                        </span>
                        <Link
                          to={`/recipes/${recipeId}`}
                          className="text-orange-500 hover:text-orange-600 text-sm font-semibold"
                        >
                          View Recipe →
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      <Toast message={toast.visible ? toast.message : ''} type={toast.type} onClose={hideToast} />
    </div>
  );
};

export default Favorites;
