import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  const linkClass = ({ isActive }) =>
    isActive
      ? 'text-white font-semibold border-b-2 border-white pb-0.5'
      : 'text-orange-100 hover:text-white transition-colors duration-200';

  const mobileLinkClass = ({ isActive }) =>
    isActive
      ? 'block px-4 py-2 text-white font-semibold bg-orange-600 rounded-lg'
      : 'block px-4 py-2 text-orange-100 hover:text-white hover:bg-orange-600 rounded-lg transition-colors';

  return (
    <nav className="bg-orange-500 shadow-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 text-white font-bold text-xl"
            onClick={() => setMenuOpen(false)}
          >
            <span className="text-2xl">🍴</span>
            <span>RecipeShare</span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-6">
            <NavLink to="/" end className={linkClass}>
              Home
            </NavLink>

            {isAuthenticated && (
              <>
                {user?.role === 'admin' && (
                  <>
                    <NavLink to="/add-recipe" className={linkClass}>
                      Add Recipe
                    </NavLink>
                    <NavLink to="/admin" className={({ isActive }) =>
                      `flex items-center gap-1 text-sm font-semibold px-3 py-1 rounded-full transition-colors
                       ${isActive ? 'bg-white text-orange-600' : 'bg-orange-600 text-white hover:bg-orange-700'}`
                    }>
                      ⚙️ Admin
                    </NavLink>
                  </>
                )}
                <NavLink to="/my-recipes" className={linkClass}>
                  My Recipes
                </NavLink>
                <NavLink to="/favorites" className={linkClass}>
                  Favorites
                </NavLink>
              </>
            )}

            {!isAuthenticated && (
              <>
                <NavLink to="/login" className={linkClass}>
                  Login
                </NavLink>
                <NavLink to="/register" className={linkClass}>
                  <span className="bg-white text-orange-500 font-semibold px-4 py-1.5 rounded-full hover:bg-orange-50 transition-colors">
                    Register
                  </span>
                </NavLink>
              </>
            )}

            {isAuthenticated && (
              <div className="flex items-center gap-3">
                <span className="text-orange-100 text-sm flex items-center gap-1.5">
                  Hi, <strong className="text-white">{user?.username}</strong>
                  {user?.role === 'admin' && (
                    <span className="bg-white text-orange-600 text-xs font-bold px-2 py-0.5 rounded-full">
                      Admin
                    </span>
                  )}
                </span>
                <button
                  onClick={handleLogout}
                  className="bg-white text-orange-500 font-semibold px-4 py-1.5 rounded-full hover:bg-orange-50 transition-colors text-sm"
                >
                  Logout
                </button>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden text-white focus:outline-none"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-orange-500 border-t border-orange-400 px-4 pb-4 space-y-1">
          <NavLink to="/" end className={mobileLinkClass} onClick={() => setMenuOpen(false)}>
            🏠 Home
          </NavLink>

          {isAuthenticated && (
            <>
              {user?.role === 'admin' && (
                <>
                  <NavLink to="/add-recipe" className={mobileLinkClass} onClick={() => setMenuOpen(false)}>
                    ➕ Add Recipe
                  </NavLink>
                  <NavLink to="/admin" className={mobileLinkClass} onClick={() => setMenuOpen(false)}>
                    ⚙️ Admin Panel
                  </NavLink>
                </>
              )}
              <NavLink to="/my-recipes" className={mobileLinkClass} onClick={() => setMenuOpen(false)}>
                📋 My Recipes
              </NavLink>
              <NavLink to="/favorites" className={mobileLinkClass} onClick={() => setMenuOpen(false)}>
                ❤️ Favorites
              </NavLink>
              <div className="px-4 py-2 text-orange-100 text-sm border-t border-orange-400 mt-2 pt-2 flex items-center gap-2">
                Logged in as <strong className="text-white">{user?.username}</strong>
                {user?.role === 'admin' && (
                  <span className="bg-white text-orange-600 text-xs font-bold px-2 py-0.5 rounded-full">
                    Admin
                  </span>
                )}
              </div>
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2 text-orange-100 hover:text-white hover:bg-orange-600 rounded-lg transition-colors"
              >
                🚪 Logout
              </button>
            </>
          )}

          {!isAuthenticated && (
            <>
              <NavLink to="/login" className={mobileLinkClass} onClick={() => setMenuOpen(false)}>
                🔐 Login
              </NavLink>
              <NavLink to="/register" className={mobileLinkClass} onClick={() => setMenuOpen(false)}>
                📝 Register
              </NavLink>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
