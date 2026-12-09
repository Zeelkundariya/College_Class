import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import './styles/minecraftTheme.css';
import { MinecraftProvider } from './context/MinecraftContext';
import { MinecraftAdvancementToast } from './components/minecraft/MinecraftAdvancementToast';
import { Navbar } from './components/Navbar';
import { ScrollHero } from './components/ScrollHero';
import { Sections } from './components/Sections';
import { TermsPage } from './pages/TermsPage';
import { RegisterPage } from './pages/RegisterPage';
import { LoginPage } from './pages/LoginPage';
import { CountdownProvider } from './components/Countdown';
import { AuthProvider } from './context/AuthContext';
import { MentorAuthProvider } from './context/MentorAuthContext';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { DashboardLayout } from './layouts/DashboardLayout';
import { Home } from './pages/dashboard/Home';
import { ProblemStatements } from './pages/dashboard/ProblemStatements';
import { Submission } from './pages/dashboard/Submission';
import { Rules } from './pages/dashboard/Rules';
import { LiveFeed } from './pages/dashboard/LiveFeed';

// Mentor Portal Pages & Layout (/pixelmento)
import { MentorLoginPage } from './pages/mentor/MentorLoginPage';
import { MentorLayout } from './layouts/MentorLayout';
import { MentorQueue } from './pages/mentor/MentorQueue';
import { MentorEvaluation } from './pages/mentor/MentorEvaluation';
import { MentorTeams } from './pages/mentor/MentorTeams';
import { MentorLeaderboard } from './pages/mentor/MentorLeaderboard';

// Admin Command Center Pages & Layout (/pixelmasters)
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminLayout } from './layouts/AdminLayout';
import { AdminOverview } from './pages/admin/AdminOverview';
import { AdminMentorScoresAndResults } from './pages/admin/AdminMentorScoresAndResults';
import { AdminSubmissions } from './pages/admin/AdminSubmissions';
import { AdminTelemetryAndPhases } from './pages/admin/AdminTelemetryAndPhases';
import { AdminProblemStatements } from './pages/admin/AdminProblemStatements';
import { AdminMentors } from './pages/admin/AdminMentors';
import { AdminTeams } from './pages/admin/AdminTeams';
import { AdminBroadcast } from './pages/admin/AdminBroadcast';
import { AdminAuditTrail } from './pages/admin/AdminAuditTrail';
import { AdminHijacking } from './pages/admin/AdminHijacking';


const LandingPage: React.FC = () => {
  const [showNavbar, setShowNavbar] = useState<boolean>(false);

  useEffect(() => {
    const handleScroll = () => {
      const heroEl = document.getElementById('scroll-hero-wrapper');
      if (heroEl) {
        const rect = heroEl.getBoundingClientRect();
        const isPastHero = rect.bottom <= window.innerHeight + 40;
        setShowNavbar(isPastHero);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div style={{ position: 'relative', width: '100%', minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar isVisible={showNavbar} />
      <ScrollHero />
      <Sections />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <MinecraftProvider>
      <AuthProvider>
        <MentorAuthProvider>
          <AdminAuthProvider>
            <CountdownProvider>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/login" element={<LoginPage />} />

                {/* Protected Student Team Dashboard Routes */}
                <Route path="/dashboard" element={<DashboardLayout />}>
                  <Route index element={<Home />} />
                  <Route path="problem-statements" element={<ProblemStatements />} />
                  <Route path="submission" element={<Submission />} />
                  <Route path="rules" element={<Rules />} />
                  <Route path="live-feed" element={<LiveFeed />} />
                </Route>

                {/* Official Mentor Portal Routes (/pixelmento) */}
                <Route path="/pixelmento" element={<Navigate to="/pixelmento/login" replace />} />
                <Route path="/pixelmento/login" element={<MentorLoginPage />} />
                <Route path="/pixelmento/dashboard" element={<MentorLayout />}>
                  <Route index element={<MentorQueue />} />
                  <Route path="evaluate" element={<MentorEvaluation />} />
                  <Route path="teams" element={<MentorTeams />} />
                  <Route path="leaderboard" element={<MentorLeaderboard />} />
                </Route>

                {/* Legacy /mentor redirects to /pixelmento */}
                <Route path="/mentor" element={<Navigate to="/pixelmento/login" replace />} />
                <Route path="/mentor/login" element={<Navigate to="/pixelmento/login" replace />} />
                <Route path="/mentor/dashboard/*" element={<Navigate to="/pixelmento/dashboard" replace />} />

                {/* Official Admin Command Center Routes (/pixelmasters) */}
                <Route path="/pixelmasters/login" element={<AdminLoginPage />} />
                <Route path="/pixelmasters" element={<AdminLayout />}>
                  <Route index element={<Navigate to="/pixelmasters/dashboard" replace />} />
                  <Route path="dashboard" element={<AdminOverview />} />
                  <Route path="dashboard/teams" element={<AdminTeams />} />
                  <Route path="dashboard/mentors" element={<AdminMentors />} />
                  <Route path="dashboard/problem-statements" element={<AdminProblemStatements />} />
                  <Route path="dashboard/submissions" element={<AdminSubmissions />} />
                  <Route path="dashboard/broadcast" element={<AdminBroadcast />} />
                  <Route path="dashboard/mentor-scores" element={<AdminMentorScoresAndResults />} />
                  <Route path="dashboard/control-center" element={<AdminTelemetryAndPhases />} />
                  <Route path="dashboard/evaluation-overview" element={<Navigate to="/pixelmasters/dashboard/mentor-scores" replace />} />
                  <Route path="dashboard/jury-leaderboard" element={<Navigate to="/pixelmasters/dashboard/mentor-scores" replace />} />
                  <Route path="dashboard/audit-trail" element={<AdminAuditTrail />} />
                  <Route path="dashboard/hijacking" element={<AdminHijacking />} />
                  <Route path="hijacking" element={<AdminHijacking />} />
                  <Route path="teams" element={<Navigate to="/pixelmasters/dashboard/teams" replace />} />
                  <Route path="mentors" element={<Navigate to="/pixelmasters/dashboard/mentors" replace />} />
                  <Route path="problem-statements" element={<Navigate to="/pixelmasters/dashboard/problem-statements" replace />} />
                  <Route path="submissions" element={<Navigate to="/pixelmasters/dashboard/submissions" replace />} />
                  <Route path="broadcast" element={<Navigate to="/pixelmasters/dashboard/broadcast" replace />} />
                  <Route path="mentor-scores" element={<Navigate to="/pixelmasters/dashboard/mentor-scores" replace />} />
                  <Route path="control-center" element={<Navigate to="/pixelmasters/dashboard/control-center" replace />} />
                  <Route path="audit-trail" element={<Navigate to="/pixelmasters/dashboard/audit-trail" replace />} />
                </Route>

                {/* Aliases for /pixelmaster (singular) and /admin */}
                <Route path="/pixelmaster/dashboard/hijacking" element={<Navigate to="/pixelmasters/dashboard/hijacking" replace />} />
                <Route path="/pixelmaster/hijacking" element={<Navigate to="/pixelmasters/hijacking" replace />} />
                <Route path="/admin/dashboard/hijacking" element={<Navigate to="/pixelmasters/dashboard/hijacking" replace />} />
                <Route path="/admin/hijacking" element={<Navigate to="/pixelmasters/hijacking" replace />} />
                <Route path="/pixelmaster/login" element={<Navigate to="/pixelmasters/login" replace />} />
                <Route path="/pixelmaster/dashboard" element={<Navigate to="/pixelmasters/dashboard" replace />} />
                <Route path="/pixelmaster/*" element={<Navigate to="/pixelmasters/dashboard" replace />} />
                <Route path="/admin/login" element={<Navigate to="/pixelmasters/login" replace />} />
                <Route path="/admin/dashboard" element={<Navigate to="/pixelmasters/dashboard" replace />} />
                <Route path="/admin/*" element={<Navigate to="/pixelmasters/dashboard" replace />} />

                {/* Fallback */}
                <Route path="*" element={<LandingPage />} />
              </Routes>
              {/* Global Minecraft UI widgets */}
              <MinecraftAdvancementToast />
            </CountdownProvider>
          </AdminAuthProvider>
        </MentorAuthProvider>
      </AuthProvider>
    </MinecraftProvider>
  );
};

export default App;
