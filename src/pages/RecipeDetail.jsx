import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getRecipeById } from '../services/recipeService';
import { getFavorites, addFavorite, removeFavorite } from '../services/favoriteService';
import { API_BASE_URL } from '../services/api';
import Spinner from '../components/Spinner';
import Toast from '../components/Toast';
import useToast from '../hooks/useToast';

const PLACEHOLDER_IMAGE = 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=1200';

const CATEGORY_COLORS = {
  Breakfast: 'bg-yellow-100 text-yellow-700',
  Lunch: 'bg-green-100 text-green-700',
  Dinner: 'bg-blue-100 text-blue-700',
  Dessert: 'bg-pink-100 text-pink-700',
  Snack: 'bg-purple-100 text-purple-700',
  Other: 'bg-gray-100 text-gray-600',
};

const RecipeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { toast, showToast, hideToast } = useToast();

  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isFavorited, setIsFavorited] = useState(false);
  const [favLoading, setFavLoading] = useState(false);

  useEffect(() => {
    const fetchRecipe = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await getRecipeById(id);
        setRecipe(res.data);

        // Check favorite status if logged in
        if (isAuthenticated) {
          try {
            const favRes = await getFavorites();
            const favIds = favRes.data.map((f) => f.recipeId?._id || f.recipeId);
            setIsFavorited(favIds.includes(id));
          } catch {
            // Non-critical — ignore
          }
        }
      } catch (err) {
        if (err.response?.status === 404) {
          setError('Recipe not found');
        } else {
          setError('Failed to load recipe. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchRecipe();
  }, [id, isAuthenticated]);

  const handleFavoriteToggle = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { message: 'Please log in to save favorites' } });
      return;
    }
    setFavLoading(true);
    try {
      if (isFavorited) {
        await removeFavorite(id);
        setIsFavorited(false);
        showToast('Removed from favorites', 'success');
      } else {
        await addFavorite(id);
        setIsFavorited(true);
        showToast('Added to favorites! ❤️', 'success');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Something went wrong', 'error');
    } finally {
      setFavLoading(false);
    }
  };

  if (loading) return <Spinner />;

  if (error) {
    return (
      <div className="page-container text-center py-20">
        <div className="text-6xl mb-4">🍽️</div>
        <h2 className="text-2xl font-bold text-gray-700 mb-2">{error}</h2>
        <Link to="/" className="btn-primary inline-block mt-4">
          Back to Home
        </Link>
      </div>
    );
  }

  if (!recipe) return null;

  const imageUrl = recipe.image
    ? recipe.image.startsWith('http')
      ? recipe.image
      : `${API_BASE_URL}/uploads/${recipe.image}`
    : PLACEHOLDER_IMAGE;

  const categoryColor = CATEGORY_COLORS[recipe.category] || CATEGORY_COLORS.Other;

  return (
    <div className="bg-cream min-h-screen">
      {/* Hero Image */}
      <div className="relative w-full" style={{ height: '400px' }}>
        <img
          src={imageUrl}
          alt={recipe.title}
          className="w-full h-full object-cover"
          onError={(e) => { e.target.src = PLACEHOLDER_IMAGE; }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm text-gray-700 px-4 py-2 rounded-full
                     shadow hover:bg-white transition flex items-center gap-2 text-sm font-medium"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>

        {/* Title overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <h1 className="text-3xl md:text-4xl font-bold text-white drop-shadow-lg">{recipe.title}</h1>
        </div>
      </div>

      <div className="page-container max-w-4xl">
        {/* Meta info bar */}
        <div className="bg-white rounded-2xl shadow-md p-5 mb-6 flex flex-wrap items-center gap-4 justify-between">
          <div className="flex flex-wrap gap-4 items-center">
            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${categoryColor}`}>
              {recipe.category}
            </span>
            <span className="flex items-center gap-1.5 text-gray-600 text-sm">
              <svg className="w-4 h-4 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <strong>{recipe.cookingTime}</strong> minutes
            </span>
            <span className="flex items-center gap-1.5 text-gray-600 text-sm">
              <svg className="w-4 h-4 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              by <strong className="ml-1">{recipe.userId?.username || 'Unknown'}</strong>
            </span>
          </div>

          {/* Favorite Button */}
          <button
            onClick={handleFavoriteToggle}
            disabled={favLoading}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-semibold text-sm transition-all duration-200
              ${isFavorited
                ? 'bg-red-50 text-red-500 border border-red-200 hover:bg-red-100'
                : 'bg-orange-50 text-orange-500 border border-orange-200 hover:bg-orange-100'
              } disabled:opacity-60`}
          >
            {favLoading ? (
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill={isFavorited ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            )}
            {isFavorited ? 'Saved' : 'Save Recipe'}
          </button>
        </div>

        {/* Description */}
        <div className="bg-white rounded-2xl shadow-md p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-3">About this Recipe</h2>
          <p className="text-gray-600 leading-relaxed">{recipe.description}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Ingredients */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <span>🛒</span> Ingredients
            </h2>
            <ul className="space-y-2">
              {recipe.ingredients.map((ingredient, index) => (
                <li key={index} className="flex items-start gap-3 text-gray-700">
                  <span className="w-2 h-2 rounded-full bg-orange-400 mt-2 flex-shrink-0" />
                  {ingredient}
                </li>
              ))}
            </ul>
          </div>

          {/* Instructions */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <span>👨‍🍳</span> Instructions
            </h2>
            <div className="space-y-3">
              {recipe.instructions.split('\n').filter(Boolean).map((step, index) => (
                <div key={index} className="flex gap-3">
                  <span className="flex-shrink-0 w-7 h-7 rounded-full bg-orange-100 text-orange-600
                                   font-bold text-sm flex items-center justify-center">
                    {index + 1}
                  </span>
                  <p className="text-gray-700 leading-relaxed pt-0.5">
                    {step.replace(/^\d+\.\s*/, '')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Toast message={toast.visible ? toast.message : ''} type={toast.type} onClose={hideToast} />
    </div>
  );
};

export default RecipeDetail;
