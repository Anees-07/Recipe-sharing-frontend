import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getStats } from '../../services/adminService';
import Spinner from '../../components/Spinner';

const StatCard = ({ icon, label, value, color, to }) => (
  <Link to={to} className="block bg-gray-800 rounded-xl p-5 border border-gray-700 hover:border-gray-500 transition-colors group">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-gray-400 text-sm font-medium">{label}</p>
        <p className="text-3xl font-bold text-white mt-1">{value ?? '—'}</p>
      </div>
      <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
    </div>
  </Link>
);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getStats()
      .then(res => setStats(res.data))
      .catch(() => setError('Failed to load dashboard data'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;
  if (error) return <p className="text-red-400 text-center py-10">{error}</p>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-gray-400 text-sm mt-1">Overview of your RecipeShare platform</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          to="/admin/users"
          label="Total Users"
          value={stats.totals.users}
          color="bg-blue-500/20"
          icon={<svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>}
        />
        <StatCard
          to="/admin/recipes"
          label="Total Recipes"
          value={stats.totals.recipes}
          color="bg-orange-500/20"
          icon={<svg className="w-6 h-6 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>}
        />
        <StatCard
          to="/admin/users"
          label="Total Favorites"
          value={stats.totals.favorites}
          color="bg-red-500/20"
          icon={<svg className="w-6 h-6 text-red-400" fill="currentColor" viewBox="0 0 24 24">
            <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>}
        />
      </div>

      {/* Category breakdown */}
      {stats.categoryCounts?.length > 0 && (
        <div className="bg-gray-800 rounded-xl p-5 border border-gray-700">
          <h2 className="text-white font-semibold mb-4">Recipes by Category</h2>
          <div className="space-y-3">
            {stats.categoryCounts
              .sort((a, b) => b.count - a.count)
              .map(cat => {
                const pct = Math.round((cat.count / stats.totals.recipes) * 100);
                return (
                  <div key={cat._id}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-300">{cat._id}</span>
                      <span className="text-gray-400">{cat.count} ({pct}%)</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div className="bg-orange-500 h-2 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Users */}
        <div className="bg-gray-800 rounded-xl p-5 border border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold">Recent Users</h2>
            <Link to="/admin/users" className="text-orange-400 text-sm hover:text-orange-300">View all →</Link>
          </div>
          <div className="space-y-3">
            {stats.recentUsers.map(u => (
              <div key={u._id} className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xs font-bold uppercase">{u.username[0]}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{u.username}</p>
                  <p className="text-gray-400 text-xs truncate">{u.email}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0
                  ${u.role === 'admin' ? 'bg-orange-500/20 text-orange-400' : 'bg-gray-700 text-gray-400'}`}>
                  {u.role}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Recipes */}
        <div className="bg-gray-800 rounded-xl p-5 border border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold">Recent Recipes</h2>
            <Link to="/admin/recipes" className="text-orange-400 text-sm hover:text-orange-300">View all →</Link>
          </div>
          <div className="space-y-3">
            {stats.recentRecipes.map(r => (
              <div key={r._id} className="flex items-center gap-3">
                <div className="w-8 h-8 bg-orange-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-orange-400 text-sm">🍴</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{r.title}</p>
                  <p className="text-gray-400 text-xs">by {r.userId?.username || 'Unknown'}</p>
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full bg-gray-700 text-gray-400 flex-shrink-0">
                  {r.category}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
