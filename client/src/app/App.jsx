import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext.jsx';
import AuthPage from '../AuthPage.jsx';
import ProfilePage from '../ProfilePage.jsx';
import OpportunitiesPage from '../OpportunitiesPage.jsx';
import ApplicationsPage from '../ApplicationsPage.jsx';
import InterviewPrepPage from '../InterviewPrepPage.jsx';
import DashboardPage from '../DashboardPage.jsx';

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) return <main className="page-message" role="status">Loading your account…</main>;

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <AuthPage mode="login" />} />
      <Route path="/register" element={user ? <Navigate to="/" replace /> : <AuthPage mode="register" />} />
      <Route path="/" element={user ? <ProfilePage /> : <Navigate to="/login" replace />} />
      <Route path="/dashboard" element={user ? <DashboardPage /> : <Navigate to="/login" replace />} />
      <Route path="/opportunities" element={user ? <OpportunitiesPage /> : <Navigate to="/login" replace />} />
      <Route path="/applications" element={user ? <ApplicationsPage /> : <Navigate to="/login" replace />} />
      <Route path="/interview-prep" element={user ? <InterviewPrepPage /> : <Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
