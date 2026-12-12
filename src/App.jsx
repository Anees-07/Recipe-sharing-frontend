import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Main pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import RecipeDetail from './pages/RecipeDetail';
import AddRecipe from './pages/AddRecipe';
import EditRecipe from './pages/EditRecipe';
import MyRecipes from './pages/MyRecipes';
import Favorites from './pages/Favorites';

// Admin pages
import AdminLogin from './pages/admin/AdminLogin';
import AdminLayout from './pages/admin/AdminLayout';
import AdminGuard from './pages/admin/AdminGuard';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminRegister from './pages/admin/AdminRegister';
import AdminUsers from './pages/admin/AdminUsers';
import AdminRecipes from './pages/admin/AdminRecipes';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* ── Admin section (own layout, no Navbar) ── */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin"
            element={
              <AdminGuard>
                <AdminLayout />
              </AdminGuard>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="register" element={<AdminRegister />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="recipes" element={<AdminRecipes />} />
          </Route>

          {/* ── Main site (with Navbar) ── */}
          <Route
            path="/*"
            element={
              <div className="min-h-screen bg-cream">
                <Navbar />
                <main>
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/recipes/:id" element={<RecipeDetail />} />

                    <Route path="/add-recipe" element={
                      <ProtectedRoute requiredRole="admin"><AddRecipe /></ProtectedRoute>
                    } />
                    <Route path="/edit-recipe/:id" element={
                      <ProtectedRoute requiredRole="admin"><EditRecipe /></ProtectedRoute>
                    } />
                    <Route path="/my-recipes" element={
                      <ProtectedRoute><MyRecipes /></ProtectedRoute>
                    } />
                    <Route path="/favorites" element={
                      <ProtectedRoute><Favorites /></ProtectedRoute>
                    } />

                    <Route path="*" element={
                      <div className="text-center py-24 px-4">
                        <div className="text-7xl mb-4">🍳</div>
                        <h1 className="text-4xl font-bold text-gray-700 mb-2">404</h1>
                        <p className="text-gray-500 mb-6">This page doesn&apos;t exist.</p>
                        <a href="/" className="btn-primary inline-block">Go Home</a>
                      </div>
                    } />
                  </Routes>
                </main>
              </div>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
