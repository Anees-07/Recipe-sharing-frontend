import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { adminLogin } from '../../services/adminService';

const AdminLogin = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated, user } = useAuth();

  // If already logged in as admin, go straight to dashboard
  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') navigate('/admin', { replace: true });
  }, [isAuthenticated, user, navigate]);

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!formData.email.trim()) e.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(formData.email)) e.email = 'Enter a valid email';
    if (!formData.password) e.password = 'Password is required';
    return e;
  };

  const handleChange = (ev) => {
    setFormData(p => ({ ...p, [ev.target.name]: ev.target.value }));
    setErrors(p => ({ ...p, [ev.target.name]: '' }));
    setApiError('');
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const ve = validate();
    if (Object.keys(ve).length) { setErrors(ve); return; }

    setLoading(true);
    try {
      const res = await adminLogin(formData);
      login(res.data.user, res.data.token);
      navigate('/admin', { replace: true });
    } catch (err) {
      setApiError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center px-4">
      <div className="bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md p-8 border border-gray-700">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-500 rounded-2xl mb-4">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white">Admin Portal</h1>
          <p className="text-gray-400 text-sm mt-1">RecipeShare Administration</p>
        </div>

        {apiError && (
          <div className="bg-red-900/50 border border-red-600 text-red-300 rounded-lg px-4 py-3 mb-6 text-sm">
            {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-1">Email Address</label>
            <input
              type="email" name="email" value={formData.email} onChange={handleChange}
              placeholder="admin@example.com"
              className={`w-full bg-gray-700 border rounded-lg px-3 py-2.5 text-white placeholder-gray-500
                focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition
                ${errors.email ? 'border-red-500' : 'border-gray-600'}`}
            />
            {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-1">Password</label>
            <input
              type="password" name="password" value={formData.password} onChange={handleChange}
              placeholder="Enter your password"
              className={`w-full bg-gray-700 border rounded-lg px-3 py-2.5 text-white placeholder-gray-500
                focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition
                ${errors.password ? 'border-red-500' : 'border-gray-600'}`}
            />
            {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
          </div>

          <button
            type="submit" disabled={loading}
            className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-semibold
                       py-3 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Signing in...
              </>
            ) : 'Sign In to Admin Panel'}
          </button>
        </form>

        <p className="text-center text-gray-500 text-xs mt-6">
          <a href="/" className="hover:text-gray-300 transition-colors">← Back to main site</a>
        </p>
      </div>
    </div>
  );
};

export default AdminLogin;
