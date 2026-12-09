import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Components
import Sidebar from './components/Sidebar';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import ClassroomSelect from './pages/ClassroomSelect';
import ClassroomLayoutView from './pages/ClassroomLayoutView';
import MySeat from './pages/MySeat';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';
import AdminClassroomView from './pages/AdminClassroomView';
import AdminBookings from './pages/AdminBookings';
import AdminStudents from './pages/AdminStudents';
import AdminSearchStudent from './pages/AdminSearchStudent';
import AdminLogin from './pages/AdminLogin';
import NotFound from './pages/NotFound';

// Protected Route Guard
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#0f0f1a' }}>
        <div className="w-10 h-10 border-4 border-t-transparent rounded-full animate-spin" style={{ borderColor: '#f9ca3a', borderTopColor: 'transparent' }} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={adminOnly ? "/master/login" : "/login"} replace />;
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Main Layout Wrapper (Sidebar + Page viewport)
const MainLayout = ({ children }) => {
  return (
    <div className="flex h-screen w-screen overflow-hidden" style={{ background: '#0f0f1a' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {children}
      </div>
    </div>
  );
};

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Navigate to="/login" replace />} />
          <Route path="/master/login" element={<AdminLogin />} />

          {/* Student Dashboard Protected Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <StudentDashboard />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/book-seat"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <ClassroomSelect />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/book-seat/:classroomId"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <ClassroomLayoutView />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-seat"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <MySeat />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <Profile />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          {/* Admin Dashboard Protected Routes */}
          <Route
            path="/master/dashboard"
            element={
              <ProtectedRoute adminOnly>
                <MainLayout>
                  <AdminDashboard />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/master/classroom/:classroomCode"
            element={
              <ProtectedRoute adminOnly>
                <MainLayout>
                  <AdminClassroomView />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/master/bookings"
            element={
              <ProtectedRoute adminOnly>
                <MainLayout>
                  <AdminBookings />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/master/students"
            element={
              <ProtectedRoute adminOnly>
                <MainLayout>
                  <AdminStudents />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/master/search"
            element={
              <ProtectedRoute adminOnly>
                <MainLayout>
                  <AdminSearchStudent />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          {/* Index Redirects */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* 404 Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
};

export default App;
