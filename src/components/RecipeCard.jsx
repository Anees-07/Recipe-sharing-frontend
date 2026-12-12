import { Link } from 'react-router-dom';
import { API_BASE_URL } from '../services/api';

const CATEGORY_COLORS = {
  Breakfast: 'bg-yellow-100 text-yellow-700',
  Lunch: 'bg-green-100 text-green-700',
  Dinner: 'bg-blue-100 text-blue-700',
  Dessert: 'bg-pink-100 text-pink-700',
  Snack: 'bg-purple-100 text-purple-700',
  Other: 'bg-gray-100 text-gray-600',
};

const PLACEHOLDER_IMAGE = 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=600';

const RecipeCard = ({ recipe }) => {
  const { _id, title, category, cookingTime, image, userId } = recipe;

  const imageUrl = image
    ? image.startsWith('http')
      ? image
      : `${API_BASE_URL}/uploads/${image}`
    : PLACEHOLDER_IMAGE;

  const authorName = userId?.username || 'Unknown';
  const categoryColor = CATEGORY_COLORS[category] || CATEGORY_COLORS.Other;

  return (
    <Link to={`/recipes/${_id}`} className="block group">
      <div className="card hover:shadow-xl transition-all duration-300 group-hover:scale-[1.02] h-full flex flex-col">
        {/* Image */}
        <div className="relative h-48 overflow-hidden">
          <img
            src={imageUrl}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              e.target.src = PLACEHOLDER_IMAGE;
            }}
          />
          {/* Category badge */}
          <span
            className={`absolute top-3 left-3 text-xs font-semibold px-2.5 py-1 rounded-full ${categoryColor}`}
          >
            {category}
          </span>
        </div>

        {/* Content */}
        <div className="p-4 flex flex-col flex-1">
          <h3 className="font-bold text-gray-800 text-lg mb-1 line-clamp-2 leading-tight">
            {title}
          </h3>

          <div className="mt-auto pt-3 flex items-center justify-between text-sm text-gray-500">
            {/* Cooking time */}
            <span className="flex items-center gap-1">
              <svg className="w-4 h-4 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {cookingTime} min
            </span>

            {/* Author */}
            <span className="flex items-center gap-1 text-gray-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              {authorName}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default RecipeCard;
