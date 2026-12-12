import { useState, useEffect, useCallback } from 'react';
import { getUsers, updateUser, deleteUser } from '../../services/adminService';
import { useAuth } from '../../context/AuthContext';
import Spinner from '../../components/Spinner';
import Toast from '../../components/Toast';
import useToast from '../../hooks/useToast';

// ── Edit User Modal ───────────────────────────────────────────────────────────
const EditUserModal = ({ user, onClose, onSave }) => {
  const { user: currentAdmin } = useAuth();
  const [form, setForm] = useState({
    username: user.username,
    email: user.email,
    role: user.role,
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.username.trim()) e.username = 'Required';
    if (!form.email.trim()) e.email = 'Required';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Invalid email';
    if (form.password && form.password.length < 6) e.password = 'At least 6 characters';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const ve = validate();
    if (Object.keys(ve).length) { setErrors(ve); return; }
    setLoading(true);
    try {
      const payload = { username: form.username, email: form.email, role: form.role };
      if (form.password) payload.password = form.password;
      const res = await updateUser(user._id, payload);
      onSave(res.data);
    } catch (err) {
      setErrors({ api: err.response?.data?.message || 'Update failed' });
    } finally {
      setLoading(false);
    }
  };

  const isSelf = user._id === currentAdmin?.id;

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
      <div className="bg-gray-800 rounded-2xl w-full max-w-md border border-gray-600 shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-gray-700">
          <h3 className="text-white font-semibold text-lg">Edit User</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {errors.api && (
            <div className="bg-red-900/50 border border-red-600 text-red-300 rounded-lg px-4 py-3 text-sm">
              {errors.api}
            </div>
          )}

          {[
            { label: 'Username', name: 'username', type: 'text' },
            { label: 'Email', name: 'email', type: 'email' },
            { label: 'New Password (optional)', name: 'password', type: 'password', placeholder: 'Leave blank to keep current' },
          ].map(f => (
            <div key={f.name}>
              <label className="block text-sm font-medium text-gray-300 mb-1">{f.label}</label>
              <input
                type={f.type} name={f.name} value={form[f.name]}
                onChange={e => { setForm(p => ({ ...p, [e.target.name]: e.target.value })); setErrors(p => ({ ...p, [e.target.name]: '' })); }}
                placeholder={f.placeholder || ''}
                className={`w-full bg-gray-700 border rounded-lg px-3 py-2 text-white placeholder-gray-500
                  focus:outline-none focus:ring-2 focus:ring-orange-500 transition text-sm
                  ${errors[f.name] ? 'border-red-500' : 'border-gray-600'}`}
              />
              {errors[f.name] && <p className="text-red-400 text-xs mt-1">{errors[f.name]}</p>}
            </div>
          ))}

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Role</label>
            <select
              value={form.role}
              onChange={e => setForm(p => ({ ...p, role: e.target.value }))}
              disabled={isSelf}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white
                         focus:outline-none focus:ring-2 focus:ring-orange-500 transition text-sm
                         disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
            {isSelf && <p className="text-gray-500 text-xs mt-1">You cannot change your own role</p>}
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-medium py-2 rounded-lg transition-colors text-sm">
              Cancel
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-medium py-2 rounded-lg transition-colors text-sm flex items-center justify-center gap-2">
              {loading ? (
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ── Main Component ────────────────────────────────────────────────────────────
const AdminUsers = () => {
  const { user: currentAdmin } = useAuth();
  const { toast, showToast, hideToast } = useToast();

  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [editingUser, setEditingUser] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchUsers = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const res = await getUsers({ search, role: roleFilter, page, limit: 10 });
      setUsers(res.data);
      setPagination(res.pagination);
    } catch {
      showToast('Failed to load users', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter]); // eslint-disable-line

  useEffect(() => { fetchUsers(1); }, [fetchUsers]);

  const handleDelete = async (u) => {
    if (!window.confirm(`Delete user "${u.username}"? This also deletes all their recipes and favorites.`)) return;
    setDeletingId(u._id);
    try {
      await deleteUser(u._id);
      setUsers(prev => prev.filter(x => x._id !== u._id));
      showToast(`User "${u.username}" deleted`, 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const handleSaved = (updated) => {
    setUsers(prev => prev.map(u => u._id === updated._id ? updated : u));
    setEditingUser(null);
    showToast('User updated successfully', 'success');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Users</h1>
        <p className="text-gray-400 text-sm mt-1">Manage registered accounts — {pagination.total} total</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-4 py-2.5 text-white
                       placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
          />
        </div>
        <select
          value={roleFilter} onChange={e => setRoleFilter(e.target.value)}
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-white text-sm
                     focus:outline-none focus:ring-2 focus:ring-orange-500"
        >
          <option value="">All Roles</option>
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
        {loading ? (
          <Spinner />
        ) : users.length === 0 ? (
          <p className="text-center text-gray-400 py-12">No users found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="text-left text-gray-400 font-medium px-5 py-3">User</th>
                  <th className="text-left text-gray-400 font-medium px-5 py-3 hidden sm:table-cell">Email</th>
                  <th className="text-left text-gray-400 font-medium px-5 py-3">Role</th>
                  <th className="text-left text-gray-400 font-medium px-5 py-3 hidden md:table-cell">Joined</th>
                  <th className="text-right text-gray-400 font-medium px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {users.map(u => (
                  <tr key={u._id} className="hover:bg-gray-750 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-orange-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-orange-400 text-xs font-bold uppercase">{u.username[0]}</span>
                        </div>
                        <div>
                          <p className="text-white font-medium">{u.username}</p>
                          <p className="text-gray-400 text-xs sm:hidden">{u.email}</p>
                        </div>
                        {u._id === currentAdmin?.id && (
                          <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full">You</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-gray-300 hidden sm:table-cell">{u.email}</td>
                    <td className="px-5 py-3">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium
                        ${u.role === 'admin' ? 'bg-orange-500/20 text-orange-400' : 'bg-gray-700 text-gray-400'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-gray-400 hidden md:table-cell">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setEditingUser(u)}
                          className="p-1.5 text-gray-400 hover:text-orange-400 hover:bg-gray-700 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDelete(u)}
                          disabled={deletingId === u._id || u._id === currentAdmin?.id}
                          className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-gray-700 rounded-lg transition-colors
                                     disabled:opacity-30 disabled:cursor-not-allowed"
                          title={u._id === currentAdmin?.id ? "Cannot delete yourself" : "Delete"}
                        >
                          {deletingId === u._id ? (
                            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                            </svg>
                          ) : (
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="border-t border-gray-700 px-5 py-3 flex items-center justify-between">
            <p className="text-gray-400 text-sm">
              Page {pagination.page} of {pagination.pages} · {pagination.total} users
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => fetchUsers(pagination.page - 1)}
                disabled={pagination.page <= 1}
                className="px-3 py-1.5 bg-gray-700 text-gray-300 rounded-lg text-sm disabled:opacity-40 hover:bg-gray-600 transition-colors"
              >
                ← Prev
              </button>
              <button
                onClick={() => fetchUsers(pagination.page + 1)}
                disabled={pagination.page >= pagination.pages}
                className="px-3 py-1.5 bg-gray-700 text-gray-300 rounded-lg text-sm disabled:opacity-40 hover:bg-gray-600 transition-colors"
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>

      {editingUser && (
        <EditUserModal user={editingUser} onClose={() => setEditingUser(null)} onSave={handleSaved} />
      )}

      <Toast message={toast.visible ? toast.message : ''} type={toast.type} onClose={hideToast} />
    </div>
  );
};

export default AdminUsers;
