const CATEGORIES = ['All', 'Breakfast', 'Lunch', 'Dinner', 'Dessert', 'Snack', 'Other'];

const CategoryFilter = ({ active, onChange }) => {
  return (
    <div className="flex flex-wrap gap-2">
      {CATEGORIES.map((cat) => (
        <button
          key={cat}
          onClick={() => onChange(cat)}
          className={`px-4 py-2 rounded-full text-sm font-semibold border transition-all duration-200 ${
            active === cat
              ? 'bg-orange-500 text-white border-orange-500 shadow-md'
              : 'bg-white text-orange-600 border-orange-300 hover:bg-orange-50 hover:border-orange-400'
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
};

export default CategoryFilter;
