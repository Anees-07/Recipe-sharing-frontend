import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { register as registerService } from '../services/authService';

const Register = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  // Step 1 = role selection, Step 2 = fill form
  const [step, setStep] = useState(1);
  const [selectedRole, setSelectedRole] = useState('');

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    adminKey: '',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setStep(2);
  };

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors((prev) => ({ ...prev, [e.target.name]: '' }));
    setApiError('');
  };

  const validate = () => {
    const e = {};
    if (!formData.username.trim()) e.username = 'Username is required';
    else if (formData.username.trim().length < 2)
      e.username = 'Username must be at least 2 characters';
    if (!formData.email.trim()) e.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(formData.email))
      e.email = 'Enter a valid email address';
    if (!formData.password) e.password = 'Password is required';
    else if (formData.password.length < 6)
      e.password = 'Password must be at least 6 characters';
    if (!formData.confirmPassword) e.confirmPassword = 'Please confirm your password';
    else if (formData.password !== formData.confirmPassword)
      e.confirmPassword = 'Passwords do not match';
    if (selectedRole === 'admin' && !formData.adminKey.trim())
      e.adminKey = 'Admin registration key is required';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ve = validate();
    if (Object.keys(ve).length > 0) { setErrors(ve); return; }

    setLoading(true);
    try {
      const payload = {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        role: selectedRole,
      };
      if (selectedRole === 'admin') payload.adminKey = formData.adminKey;

      const res = await registerService(payload);
      login(res.data.user, res.data.token);

      // Admins go to admin dashboard, users go to home
      if (res.data.user.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      setApiError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ── Step 1: Role selection ────────────────────────────────────────────────
  if (step === 1) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center px-4 py-12">
        <div className="bg-white rounded-2xl shadow-lg w-full max-w-lg p-8">
          <div className="text-center mb-10">
            <div className="text-5xl mb-3">👋</div>
            <h1 className="text-3xl font-bold text-gray-800">Join RecipeShare</h1>
            <p className="text-gray-500 mt-2">First, tell us how you want to register</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* User card */}
            <button
              onClick={() => handleRoleSelect('user')}
              className="group flex flex-col items-center gap-4 p-6 rounded-2xl border-2 border-gray-200
                         hover:border-orange-400 hover:bg-orange-50 transition-all duration-200 text-left"
            >
              <div className="w-16 h-16 bg-orange-100 group-hover:bg-orange-200 rounded-2xl flex items-center
                              justify-center transition-colors duration-200">
                <svg className="w-8 h-8 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div className="text-center">
                <p className="font-bold text-gray-800 text-lg">User</p>
                <p className="text-gray-500 text-xs mt-1 leading-relaxed">
                  Browse recipes, save favorites, and enjoy the community
                </p>
              </div>
              <span className="mt-auto w-full text-center bg-orange-500 group-hover:bg-orange-600
                               text-white font-semibold py-2 rounded-xl text-sm transition-colors">
                Register as User
              </span>
            </button>

            {/* Admin card */}
            <button
              onClick={() => handleRoleSelect('admin')}
              className="group flex flex-col items-center gap-4 p-6 rounded-2xl border-2 border-gray-200
                         hover:border-gray-800 hover:bg-gray-50 transition-all duration-200 text-left"
            >
              <div className="w-16 h-16 bg-gray-100 group-hover:bg-gray-200 rounded-2xl flex items-center
                              justify-center transition-colors duration-200">
                <svg className="w-8 h-8 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04
                       A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622
                       0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div className="text-center">
                <p className="font-bold text-gray-800 text-lg">Admin</p>
                <p className="text-gray-500 text-xs mt-1 leading-relaxed">
                  Manage recipes, users, and the platform (key required)
                </p>
              </div>
              <span className="mt-auto w-full text-center bg-gray-800 group-hover:bg-gray-900
                               text-white font-semibold py-2 rounded-xl text-sm transition-colors">
                Register as Admin
              </span>
            </button>
          </div>

          <p className="text-center text-gray-500 text-sm mt-8">
            Already have an account?{' '}
            <Link to="/login" className="text-orange-500 font-semibold hover:text-orange-600">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    );
  }

  // ── Step 2: Registration form ─────────────────────────────────────────────
  const isAdmin = selectedRole === 'admin';

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-4 py-12">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-md p-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => { setStep(1); setApiError(''); setErrors({}); }}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-500 hover:text-gray-700"
            aria-label="Go back"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex-1 text-center">
            <div className="text-3xl mb-1">{isAdmin ? '🛡️' : '🍽️'}</div>
            <h1 className="text-2xl font-bold text-gray-800">
              {isAdmin ? 'Create Admin Account' : 'Create User Account'}
            </h1>
          </div>
        </div>

        {/* Role badge */}
        <div className={`flex items-center gap-2 px-4 py-2 rounded-xl mb-6 text-sm font-medium
          ${isAdmin ? 'bg-gray-100 text-gray-700 border border-gray-300' : 'bg-orange-50 text-orange-700 border border-orange-200'}`}>
          <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {isAdmin ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            )}
          </svg>
          Registering as: <strong>{isAdmin ? 'Administrator' : 'User'}</strong>
        </div>

        {/* API error */}
        {apiError && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg px-4 py-3 mb-5 text-sm">
            {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Username */}
          <div>
            <label className="form-label">Username</label>
            <input type="text" name="username" value={formData.username} onChange={handleChange}
              placeholder="Choose a username"
              className={`input-field ${errors.username ? 'border-red-400' : ''}`} />
            {errors.username && <p className="error-text">{errors.username}</p>}
          </div>

          {/* Email */}
          <div>
            <label className="form-label">Email Address</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange}
              placeholder="you@example.com"
              className={`input-field ${errors.email ? 'border-red-400' : ''}`} />
            {errors.email && <p className="error-text">{errors.email}</p>}
          </div>

          {/* Password */}
          <div>
            <label className="form-label">Password</label>
            <input type="password" name="password" value={formData.password} onChange={handleChange}
              placeholder="At least 6 characters"
              className={`input-field ${errors.password ? 'border-red-400' : ''}`} />
            {errors.password && <p className="error-text">{errors.password}</p>}
          </div>

          {/* Confirm Password */}
          <div>
            <label className="form-label">Confirm Password</label>
            <input type="password" name="confirmPassword" value={formData.confirmPassword}
              onChange={handleChange} placeholder="Repeat your password"
              className={`input-field ${errors.confirmPassword ? 'border-red-400' : ''}`} />
            {errors.confirmPassword && <p className="error-text">{errors.confirmPassword}</p>}
          </div>

          {/* Admin Key — only shown when registering as admin */}
          {isAdmin && (
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm text-gray-600 font-medium">
                <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                </svg>
                Admin Registration Key Required
              </div>
              <input
                type="password" name="adminKey" value={formData.adminKey} onChange={handleChange}
                placeholder="Enter the admin registration key"
                className={`input-field bg-white ${errors.adminKey ? 'border-red-400' : ''}`} />
              {errors.adminKey && <p className="error-text">{errors.adminKey}</p>}
              <p className="text-xs text-gray-400">
                Contact the site owner to get the admin registration key.
              </p>
            </div>
          )}

          {/* Submit */}
          <button type="submit" disabled={loading}
            className={`w-full py-3 text-base font-semibold rounded-lg text-white transition-colors
              disabled:opacity-50 disabled:cursor-not-allowed
              ${isAdmin ? 'bg-gray-800 hover:bg-gray-900' : 'bg-orange-500 hover:bg-orange-600'}`}>
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Creating account...
              </span>
            ) : (
              `Create ${isAdmin ? 'Admin' : 'User'} Account`
            )}
          </button>
        </form>

        <p className="text-center text-gray-500 text-sm mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-orange-500 font-semibold hover:text-orange-600">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
