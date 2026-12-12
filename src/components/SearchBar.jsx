import { useState, useEffect } from 'react';

const SearchBar = ({ value, onChange }) => {
  const [inputValue, setInputValue] = useState(value || '');

  // Debounce: wait 300ms after user stops typing
  useEffect(() => {
    const timer = setTimeout(() => {
      onChange(inputValue);
    }, 300);
    return () => clearTimeout(timer);
  }, [inputValue, onChange]);

  // Sync if parent resets the value
  useEffect(() => {
    setInputValue(value || '');
  }, [value]);

  return (
    <div className="relative w-full max-w-xl">
      <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        placeholder="Search recipes by name or description..."
        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl bg-white shadow-sm
                   focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent
                   transition text-gray-700 placeholder-gray-400"
      />
      {inputValue && (
        <button
          onClick={() => {
            setInputValue('');
            onChange('');
          }}
          className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
};

export default SearchBar;
