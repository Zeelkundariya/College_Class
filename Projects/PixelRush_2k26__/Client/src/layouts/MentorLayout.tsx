import React from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useMentorAuth } from '../context/MentorAuthContext';
import { MentorNavbar } from '../components/mentor/MentorNavbar';
import { ProblemStatementDrawer } from '../components/mentor/ProblemStatementDrawer';

export const MentorLayout: React.FC = () => {
  const { isAuthenticated, isLoading } = useMentorAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          background: 'var(--bg)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'var(--font-mono)',
          fontSize: '13px',
          color: 'var(--text-secondary)',
          gap: '12px',
        }}
      >
        <span
          style={{
            width: '12px',
            height: '12px',
            background: 'var(--accent-cyan)',
            display: 'inline-block',
            animation: 'pulse-dot 1s infinite alternate',
          }}
        />
        <span>VERIFYING MENTOR CREDENTIALS & SESSIONS...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/pixelmento/login" state={{ from: location }} replace />;
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg)',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
      }}
    >
      <MentorNavbar />
      <ProblemStatementDrawer />
      <main
        style={{
          flex: 1,
          paddingTop: '88px',
          paddingBottom: '64px',
        }}
      >
        <div className="container">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
