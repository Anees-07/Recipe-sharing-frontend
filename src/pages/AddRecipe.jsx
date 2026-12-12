import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createRecipe } from '../services/recipeService';
import Toast from '../components/Toast';
import useToast from '../hooks/useToast';

const CATEGORIES = ['Breakfast', 'Lunch', 'Dinner', 'Dessert', 'Snack', 'Other'];

const AddRecipe = () => {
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
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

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

  const addIngredient = () => {
    setIngredients((prev) => [...prev, '']);
  };

  const removeIngredient = (index) => {
    if (ingredients.length === 1) return;
    setIngredients((prev) => prev.filter((_, i) => i !== index));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!imageFile) newErrors.image = 'Please upload a recipe image';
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
      data.append('image', imageFile);
      ingredients.filter((i) => i.trim()).forEach((ingredient) => {
        data.append('ingredients', ingredient.trim());
      });

      const res = await createRecipe(data);
      showToast('Recipe added successfully! 🎉', 'success');
      setTimeout(() => navigate(`/recipes/${res.data._id}`), 1000);
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Failed to create recipe. Please try again.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-cream min-h-screen py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-800">Add New Recipe</h1>
            <p className="text-gray-500 mt-1">Share your delicious creation with the world</p>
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
                placeholder="e.g. Classic Spaghetti Carbonara"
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
                placeholder="Briefly describe your recipe..."
                className={`input-field resize-none ${errors.description ? 'border-red-400' : ''}`}
              />
              {errors.description && <p className="error-text">{errors.description}</p>}
            </div>

            {/* Image Upload */}
            <div>
              <label className="form-label">Recipe Image *</label>
              <div className={`border-2 border-dashed rounded-xl p-6 text-center transition
                ${errors.image ? 'border-red-400 bg-red-50' : 'border-gray-300 hover:border-orange-400 bg-gray-50'}`}>
                {imagePreview ? (
                  <div>
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="max-h-48 mx-auto rounded-lg object-cover mb-3"
                    />
                    <p className="text-sm text-gray-500 mb-2">{imageFile?.name}</p>
                    <label className="cursor-pointer text-orange-500 hover:text-orange-600 text-sm font-medium">
                      Change image
                      <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                    </label>
                  </div>
                ) : (
                  <label className="cursor-pointer block">
                    <div className="text-4xl mb-2">📷</div>
                    <p className="text-gray-500 text-sm mb-1">Click to upload a recipe photo</p>
                    <p className="text-gray-400 text-xs">JPG, PNG, WebP — max 5MB</p>
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                  </label>
                )}
              </div>
              {errors.image && <p className="error-text">{errors.image}</p>}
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
                      placeholder={`Ingredient ${index + 1} (e.g. 2 cups flour)`}
                      className={`input-field ${errors.ingredients ? 'border-red-400' : ''}`}
                    />
                    <button
                      type="button"
                      onClick={() => removeIngredient(index)}
                      disabled={ingredients.length === 1}
                      className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-lg
                                 text-red-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30
                                 disabled:cursor-not-allowed transition"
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
                Add another ingredient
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
                placeholder="Step 1. Preheat the oven...&#10;Step 2. Mix the ingredients...&#10;Step 3. ..."
                className={`input-field resize-none ${errors.instructions ? 'border-red-400' : ''}`}
              />
              <p className="text-xs text-gray-400 mt-1">Write each step on a new line</p>
              {errors.instructions && <p className="error-text">{errors.instructions}</p>}
            </div>

            {/* Cooking Time & Category (side by side) */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label">Cooking Time (minutes) *</label>
                <input
                  type="number"
                  name="cookingTime"
                  value={formData.cookingTime}
                  onChange={handleChange}
                  min="1"
                  placeholder="30"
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

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 text-base"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Publishing Recipe...
                </span>
              ) : (
                '🍴 Publish Recipe'
              )}
            </button>
          </form>
        </div>
      </div>

      <Toast message={toast.visible ? toast.message : ''} type={toast.type} onClose={hideToast} />
    </div>
  );
};

export default AddRecipe;
