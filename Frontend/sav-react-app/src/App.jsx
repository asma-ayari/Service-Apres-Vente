import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/common/Navbar';
import ProtectedRoute from './components/common/ProtectedRoute';

// Pages publiques
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

// Pages Client
import ClientDashboard from './pages/client/ClientDashboard';
import ClientArticles from './pages/client/ClientArticles';
import ClientReclamations from './pages/client/ClientReclamations';
import ClientProfile from './pages/client/ClientProfile';

// Pages Admin
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminReclamations from './pages/admin/AdminReclamations';
import AdminInterventions from './pages/admin/AdminInterventions';
import AdminArticles from './pages/admin/AdminArticles';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <Routes>
            {/* Routes publiques */}
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Routes Client */}
            <Route
              path="/client/dashboard"
              element={
                <ProtectedRoute>
                  <ClientDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/client/articles"
              element={
                <ProtectedRoute>
                  <ClientArticles />
                </ProtectedRoute>
              }
            />
            <Route
              path="/client/reclamations"
              element={
                <ProtectedRoute>
                  <ClientReclamations />
                </ProtectedRoute>
              }
            />
            <Route
              path="/client/profile"
              element={
                <ProtectedRoute>
                  <ClientProfile />
                </ProtectedRoute>
              }
            />

            {/* Routes Admin */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute adminOnly>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/reclamations"
              element={
                <ProtectedRoute adminOnly>
                  <AdminReclamations />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/interventions"
              element={
                <ProtectedRoute adminOnly>
                  <AdminInterventions />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/articles"
              element={
                <ProtectedRoute adminOnly>
                  <AdminArticles />
                </ProtectedRoute>
              }
            />

            {/* Redirection par défaut */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;