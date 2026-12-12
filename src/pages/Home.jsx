import { useState, useEffect, useCallback } from 'react';
import RecipeCard from '../components/RecipeCard';
import SearchBar from '../components/SearchBar';
import CategoryFilter from '../components/CategoryFilter';
import Spinner from '../components/Spinner';
import { getRecipes } from '../services/recipeService';

const Home = () => {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const fetchRecipes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getRecipes({ search, category });
      setRecipes(res.data || []);
    } catch (err) {
      setError('Failed to load recipes. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, category]);

  useEffect(() => {
    fetchRecipes();
  }, [fetchRecipes]);

  const handleCategoryChange = (cat) => {
    setCategory(cat);
  };

  const handleSearchChange = useCallback((val) => {
    setSearch(val);
  }, []);

  return (
    <div>
      {/* Hero Banner */}
      <div
        className="relative bg-gradient-to-br from-orange-500 to-orange-600 text-white py-20 px-4"
        style={{
          backgroundImage:
            "linear-gradient(rgba(234,88,12,0.88), rgba(194,65,12,0.92)), url('https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1600')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4 leading-tight">
            Discover & Share <br />
            <span className="text-orange-200">Delicious Recipes</span>
          </h1>
          <p className="text-orange-100 text-lg md:text-xl mb-8 max-w-xl mx-auto">
            Explore thousands of recipes from home cooks around the world. Find your next
            favorite meal and share your culinary creations.
          </p>
          <div className="flex justify-center">
            <SearchBar value={search} onChange={handleSearchChange} />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="page-container">
        {/* Category Filter */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-700 mb-4">Browse by Category</h2>
          <CategoryFilter active={category} onChange={handleCategoryChange} />
        </div>

        {/* Results header */}
        {!loading && !error && (
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800">
              {search
                ? `Results for "${search}"`
                : category !== 'All'
                ? `${category} Recipes`
                : 'All Recipes'}
            </h2>
            <span className="text-gray-400 text-sm">{recipes.length} recipe{recipes.length !== 1 ? 's' : ''}</span>
          </div>
        )}

        {/* Loading */}
        {loading && <Spinner />}

        {/* Error */}
        {error && !loading && (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">😕</div>
            <p className="text-red-500 text-lg mb-4">{error}</p>
            <button onClick={fetchRecipes} className="btn-primary">
              Try Again
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && recipes.length === 0 && (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🍽️</div>
            <h3 className="text-2xl font-bold text-gray-600 mb-2">No recipes found</h3>
            <p className="text-gray-400 mb-6">
              {search
                ? `No recipes match "${search}". Try a different search term.`
                : 'No recipes in this category yet. Be the first to add one!'}
            </p>
            {search && (
              <button
                onClick={() => {
                  setSearch('');
                  setCategory('All');
                }}
                className="btn-secondary"
              >
                Clear Filters
              </button>
            )}
          </div>
        )}

        {/* Recipe Grid */}
        {!loading && !error && recipes.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recipes.map((recipe) => (
              <RecipeCard key={recipe._id} recipe={recipe} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
