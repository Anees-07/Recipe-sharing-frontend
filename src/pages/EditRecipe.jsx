import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getRecipeById, updateRecipe } from '../services/recipeService';
import { API_BASE_URL } from '../services/api';
import Spinner from '../components/Spinner';
import Toast from '../components/Toast';
import useToast from '../hooks/useToast';

const CATEGORIES = ['Breakfast', 'Lunch', 'Dinner', 'Dessert', 'Snack', 'Other'];

const EditRecipe = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast, showToast, hideToast } = useToast();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    instructions: '',
    cookingTime: '',
    category: '',
  });
  const [ingredients, setIngredients] = useState(['']);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [existingImage, setExistingImage] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  // Load existing recipe data
  useEffect(() => {
    const fetchRecipe = async () => {
      setFetchLoading(true);
      try {
        const res = await getRecipeById(id);
        const recipe = res.data;
        setFormData({
          title: recipe.title,
          description: recipe.description,
          instructions: recipe.instructions,
          cookingTime: recipe.cookingTime.toString(),
          category: recipe.category,
        });
        setIngredients(recipe.ingredients.length > 0 ? recipe.ingredients : ['']);
        if (recipe.image) {
          setExistingImage(recipe.image);
          const url = recipe.image.startsWith('http')
            ? recipe.image
            : `${API_BASE_URL}/uploads/${recipe.image}`;
          setImagePreview(url);
        }
      } catch (err) {
        if (err.response?.status === 403) {
          setFetchError('You are not authorized to edit this recipe.');
        } else {
          setFetchError('Failed to load recipe for editing.');
        }
      } finally {
        setFetchLoading(false);
      }
    };
    fetchRecipe();
  }, [id]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors((prev) => ({ ...prev, [e.target.name]: '' }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setErrors((prev) => ({ ...prev, image: '' }));
    }
  };

  const handleIngredientChange = (index, value) => {
    setIngredients((prev) => {
      const updated = [...prev];
      updated[index] = value;
      return updated;
    });
    setErrors((prev) => ({ ...prev, ingredients: '' }));
  };

  const addIngredient = () => setIngredients((prev) => [...prev, '']);

  const removeIngredient = (index) => {
    if (ingredients.length === 1) return;
    setIngredients((prev) => prev.filter((_, i) => i !== index));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    const filledIngredients = ingredients.filter((i) => i.trim());
    if (filledIngredients.length === 0)
      newErrors.ingredients = 'At least one ingredient is required';
    if (!formData.instructions.trim()) newErrors.instructions = 'Instructions are required';
    if (!formData.cookingTime || Number(formData.cookingTime) < 1)
      newErrors.cookingTime = 'Cooking time must be at least 1 minute';
    if (!formData.category) newErrors.category = 'Please select a category';
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setLoading(true);
    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('description', formData.description);
      data.append('instructions', formData.instructions);
      data.append('cookingTime', formData.cookingTime);
      data.append('category', formData.category);
      ingredients.filter((i) => i.trim()).forEach((ingredient) => {
        data.append('ingredients', ingredient.trim());
      });
      if (imageFile) {
        data.append('image', imageFile);
      }

      await updateRecipe(id, data);
      showToast('Recipe updated successfully! ✅', 'success');
      setTimeout(() => navigate(`/recipes/${id}`), 1000);
    } catch (err) {
      if (err.response?.status === 403) {
        showToast('You are not authorized to edit this recipe', 'error');
      } else {
        showToast(err.response?.data?.message || 'Failed to update recipe', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) return <Spinner />;

  if (fetchError) {
    return (
      <div className="page-container text-center py-20">
        <div className="text-5xl mb-4">🚫</div>
        <h2 className="text-2xl font-bold text-gray-700 mb-2">{fetchError}</h2>
        <button onClick={() => navigate(-1)} className="btn-secondary mt-4">
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="bg-cream min-h-screen py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-800">Edit Recipe</h1>
            <p className="text-gray-500 mt-1">Update your recipe details below</p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            {/* Title */}
            <div>
              <label className="form-label">Recipe Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className={`input-field ${errors.title ? 'border-red-400' : ''}`}
              />
              {errors.title && <p className="error-text">{errors.title}</p>}
            </div>

            {/* Description */}
            <div>
              <label className="form-label">Description *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className={`input-field resize-none ${errors.description ? 'border-red-400' : ''}`}
              />
              {errors.description && <p className="error-text">{errors.description}</p>}
            </div>

            {/* Image */}
            <div>
              <label className="form-label">Recipe Image</label>
              {imagePreview && (
                <div className="mb-3">
                  <img
                    src={imagePreview}
                    alt="Current"
                    className="max-h-48 rounded-lg object-cover"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    {imageFile ? `New: ${imageFile.name}` : 'Current image'}
                  </p>
                </div>
              )}
              <label className="cursor-pointer inline-flex items-center gap-2 text-orange-500 hover:text-orange-600 font-medium text-sm border border-orange-300 rounded-lg px-4 py-2 hover:bg-orange-50 transition">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {existingImage ? 'Replace Image (optional)' : 'Upload Image'}
                <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
              </label>
            </div>

            {/* Ingredients */}
            <div>
              <label className="form-label">Ingredients *</label>
              <div className="space-y-2">
                {ingredients.map((ingredient, index) => (
                  <div key={index} className="flex gap-2">
                    <input
                      type="text"
                      value={ingredient}
                      onChange={(e) => handleIngredientChange(index, e.target.value)}
                      placeholder={`Ingredient ${index + 1}`}
                      className={`input-field ${errors.ingredients ? 'border-red-400' : ''}`}
                    />
                    <button
                      type="button"
                      onClick={() => removeIngredient(index)}
                      disabled={ingredients.length === 1}
                      className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-lg
                                 text-red-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30 transition"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              {errors.ingredients && <p className="error-text">{errors.ingredients}</p>}
              <button
                type="button"
                onClick={addIngredient}
                className="mt-2 text-orange-500 hover:text-orange-600 text-sm font-medium flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add ingredient
              </button>
            </div>

            {/* Instructions */}
            <div>
              <label className="form-label">Cooking Instructions *</label>
              <textarea
                name="instructions"
                value={formData.instructions}
                onChange={handleChange}
                rows={6}
                className={`input-field resize-none ${errors.instructions ? 'border-red-400' : ''}`}
              />
              {errors.instructions && <p className="error-text">{errors.instructions}</p>}
            </div>

            {/* Cooking Time & Category */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label">Cooking Time (minutes) *</label>
                <input
                  type="number"
                  name="cookingTime"
                  value={formData.cookingTime}
                  onChange={handleChange}
                  min="1"
                  className={`input-field ${errors.cookingTime ? 'border-red-400' : ''}`}
                />
                {errors.cookingTime && <p className="error-text">{errors.cookingTime}</p>}
              </div>
              <div>
                <label className="form-label">Category *</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className={`input-field ${errors.category ? 'border-red-400' : ''}`}
                >
                  <option value="">Select category</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                {errors.category && <p className="error-text">{errors.category}</p>}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="btn-secondary flex-1 py-3"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex-1 py-3"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Saving...
                  </span>
                ) : (
                  'Save Changes'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      <Toast message={toast.visible ? toast.message : ''} type={toast.type} onClose={hideToast} />
    </div>
  );
};

export default EditRecipe;
