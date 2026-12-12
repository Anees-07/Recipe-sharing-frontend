import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getAdminRecipes, adminDeleteRecipe } from '../../services/adminService';
import { API_BASE_URL } from '../../services/api';
import Spinner from '../../components/Spinner';
import Toast from '../../components/Toast';
import useToast from '../../hooks/useToast';

const CATEGORIES = ['All', 'Breakfast', 'Lunch', 'Dinner', 'Dessert', 'Snack', 'Other'];

const CATEGORY_COLORS = {
  Breakfast: 'bg-yellow-500/20 text-yellow-400',
  Lunch: 'bg-green-500/20 text-green-400',
  Dinner: 'bg-blue-500/20 text-blue-400',
  Dessert: 'bg-pink-500/20 text-pink-400',
  Snack: 'bg-purple-500/20 text-purple-400',
  Other: 'bg-gray-600 text-gray-400',
};

const PLACEHOLDER = 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=120';

const AdminRecipes = () => {
  const { toast, showToast, hideToast } = useToast();

  const [recipes, setRecipes] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const fetchRecipes = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const res = await getAdminRecipes({ search, category: category === 'All' ? '' : category, page, limit: 10 });
      setRecipes(res.data);
      setPagination(res.pagination);
    } catch {
      showToast('Failed to load recipes', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, category]); // eslint-disable-line

  useEffect(() => { fetchRecipes(1); }, [fetchRecipes]);

  const handleDelete = async (recipe) => {
    if (!window.confirm(`Delete "${recipe.title}"? This cannot be undone.`)) return;
    setDeletingId(recipe._id);
    try {
      await adminDeleteRecipe(recipe._id);
      setRecipes(prev => prev.filter(r => r._id !== recipe._id));
      setPagination(prev => ({ ...prev, total: prev.total - 1 }));
      showToast(`"${recipe.title}" deleted`, 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Recipes</h1>
          <p className="text-gray-400 text-sm mt-1">{pagination.total} total recipes</p>
        </div>
        <Link
          to="/add-recipe"
          className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-4 py-2 rounded-lg
                     transition-colors text-sm flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add New Recipe
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search recipes..."
            className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-4 py-2.5 text-white
                       placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
          />
        </div>
        <select
          value={category} onChange={e => setCategory(e.target.value)}
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-white text-sm
                     focus:outline-none focus:ring-2 focus:ring-orange-500"
        >
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
        {loading ? (
          <Spinner />
        ) : recipes.length === 0 ? (
          <p className="text-center text-gray-400 py-12">No recipes found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="text-left text-gray-400 font-medium px-5 py-3">Recipe</th>
                  <th className="text-left text-gray-400 font-medium px-5 py-3 hidden sm:table-cell">Category</th>
                  <th className="text-left text-gray-400 font-medium px-5 py-3 hidden md:table-cell">Author</th>
                  <th className="text-left text-gray-400 font-medium px-5 py-3 hidden lg:table-cell">Added</th>
                  <th className="text-right text-gray-400 font-medium px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {recipes.map(recipe => {
                  const imgSrc = recipe.image
                    ? recipe.image.startsWith('http') ? recipe.image : `${API_BASE_URL}/uploads/${recipe.image}`
                    : PLACEHOLDER;

                  return (
                    <tr key={recipe._id} className="hover:bg-gray-750 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={imgSrc} alt={recipe.title}
                            className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                            onError={e => { e.target.src = PLACEHOLDER; }}
                          />
                          <div className="min-w-0">
                            <p className="text-white font-medium truncate max-w-[180px]">{recipe.title}</p>
                            <p className="text-gray-400 text-xs sm:hidden">{recipe.category}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 hidden sm:table-cell">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${CATEGORY_COLORS[recipe.category] || CATEGORY_COLORS.Other}`}>
                          {recipe.category}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-gray-300 hidden md:table-cell">
                        {recipe.userId?.username || <span className="text-gray-500 italic">Unknown</span>}
                      </td>
                      <td className="px-5 py-3 text-gray-400 hidden lg:table-cell">
                        {new Date(recipe.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/recipes/${recipe._id}`}
                            target="_blank"
                            className="p-1.5 text-gray-400 hover:text-blue-400 hover:bg-gray-700 rounded-lg transition-colors"
                            title="View on site"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                          </Link>
                          <Link
                            to={`/edit-recipe/${recipe._id}`}
                            className="p-1.5 text-gray-400 hover:text-orange-400 hover:bg-gray-700 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </Link>
                          <button
                            onClick={() => handleDelete(recipe)}
                            disabled={deletingId === recipe._id}
                            className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-40"
                            title="Delete"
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
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="border-t border-gray-700 px-5 py-3 flex items-center justify-between">
            <p className="text-gray-400 text-sm">
              Page {pagination.page} of {pagination.pages} · {pagination.total} recipes
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => fetchRecipes(pagination.page - 1)}
                disabled={pagination.page <= 1}
                className="px-3 py-1.5 bg-gray-700 text-gray-300 rounded-lg text-sm disabled:opacity-40 hover:bg-gray-600 transition-colors"
              >← Prev</button>
              <button
                onClick={() => fetchRecipes(pagination.page + 1)}
                disabled={pagination.page >= pagination.pages}
                className="px-3 py-1.5 bg-gray-700 text-gray-300 rounded-lg text-sm disabled:opacity-40 hover:bg-gray-600 transition-colors"
              >Next →</button>
            </div>
          </div>
        )}
      </div>

      <Toast message={toast.visible ? toast.message : ''} type={toast.type} onClose={hideToast} />
    </div>
  );
};

export default AdminRecipes;
