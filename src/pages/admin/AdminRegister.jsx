import { useState } from 'react';
import { adminRegister } from '../../services/adminService';
import Toast from '../../components/Toast';
import useToast from '../../hooks/useToast';

const AdminRegister = () => {
  const { toast, showToast, hideToast } = useToast();

  const [formData, setFormData] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!formData.username.trim()) e.username = 'Username is required';
    else if (formData.username.trim().length < 2) e.username = 'At least 2 characters';
    if (!formData.email.trim()) e.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(formData.email)) e.email = 'Enter a valid email';
    if (!formData.password) e.password = 'Password is required';
    else if (formData.password.length < 6) e.password = 'At least 6 characters';
    if (!formData.confirmPassword) e.confirmPassword = 'Please confirm your password';
    else if (formData.password !== formData.confirmPassword) e.confirmPassword = 'Passwords do not match';
    return e;
  };

  const handleChange = (ev) => {
    setFormData(p => ({ ...p, [ev.target.name]: ev.target.value }));
    setErrors(p => ({ ...p, [ev.target.name]: '' }));
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const ve = validate();
    if (Object.keys(ve).length) { setErrors(ve); return; }

    setLoading(true);
    try {
      const res = await adminRegister({
        username: formData.username,
        email: formData.email,
        password: formData.password,
      });
      showToast(res.message, 'success');
      setFormData({ username: '', email: '', password: '', confirmPassword: '' });
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create admin account', 'error');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field) =>
    `w-full bg-gray-700 border rounded-lg px-3 py-2.5 text-white placeholder-gray-500
     focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition
     ${errors[field] ? 'border-red-500' : 'border-gray-600'}`;

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Create Admin Account</h1>
        <p className="text-gray-400 text-sm mt-1">
          New accounts created here are automatically granted admin privileges.
        </p>
      </div>

      <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Username */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-1">Username</label>
            <input type="text" name="username" value={formData.username} onChange={handleChange}
              placeholder="Admin username" className={inputClass('username')} />
            {errors.username && <p className="text-red-400 text-xs mt-1">{errors.username}</p>}
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-1">Email Address</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange}
              placeholder="admin@example.com" className={inputClass('email')} />
            {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-1">Password</label>
            <input type="password" name="password" value={formData.password} onChange={handleChange}
              placeholder="At least 6 characters" className={inputClass('password')} />
            {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-1">Confirm Password</label>
            <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange}
              placeholder="Repeat password" className={inputClass('confirmPassword')} />
            {errors.confirmPassword && <p className="text-red-400 text-xs mt-1">{errors.confirmPassword}</p>}
          </div>

          <button type="submit" disabled={loading}
            className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-semibold
                       py-3 rounded-lg transition-colors flex items-center justify-center gap-2">
            {loading ? (
              <>
                <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Creating...
              </>
            ) : '+ Create Admin Account'}
          </button>
        </form>
      </div>

      {/* Info box */}
      <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl p-4 text-sm text-orange-300">
        <p className="font-semibold mb-1">ℹ️ About Admin Accounts</p>
        <p className="text-orange-400 text-xs">
          Admin accounts can log in through <strong>/admin/login</strong>, manage all users and recipes,
          and add new recipes on the main site. Only existing admins can create other admin accounts.
        </p>
      </div>

      <Toast message={toast.visible ? toast.message : ''} type={toast.type} onClose={hideToast} />
    </div>
  );
};

export default AdminRegister;
