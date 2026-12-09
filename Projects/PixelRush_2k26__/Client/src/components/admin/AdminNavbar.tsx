import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { HijackUnlockModal } from './HijackUnlockModal';

export const AdminNavbar: React.FC = () => {
  const { admin, logout } = useAdminAuth();
  const navigate = useNavigate();
  const [showHijackModal, setShowHijackModal] = useState<boolean>(false);

  const handleProfileClick = () => {
    setShowHijackModal(true);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/pixelmasters/login');
  };

  const navLinks = [
    { to: '/pixelmasters/dashboard', label: 'Control Panel', end: true },
    { to: '/pixelmasters/dashboard/problem-statements', label: 'Problem Statements', end: false },
    { to: '/pixelmasters/dashboard/mentors', label: 'Mentors', end: false },
    { to: '/pixelmasters/dashboard/evaluation-overview', label: 'Scores', end: false },
    { to: '/pixelmasters/dashboard/teams', label: 'Teams', end: false },
    { to: '/pixelmasters/dashboard/jury-leaderboard', label: 'Leaderboard', end: false },
    { to: '/pixelmasters/dashboard/broadcast', label: 'Broadcast', end: false },
  ];

  return (
    <header
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '60px',
        background: 'rgba(245, 242, 235, 0.95)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: '1px solid var(--border)',
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
          maxWidth: '1440px',
          margin: '0 auto',
          padding: '0 24px',
          gap: '16px',
        }}
      >
        {/* Left: Brand + Admin Marker */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
          <Link
            to="/pixelmasters/dashboard"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontFamily: 'var(--font-mono)',
              fontSize: '15px',
              fontWeight: 700,
              color: 'var(--text-primary)',
              textDecoration: 'none',
              letterSpacing: '-0.02em',
            }}
          >
            <img
              src="/pixelrush_logo.png"
              alt="PixelRush Logo"
              style={{
                width: '24px',
                height: '24px',
                objectFit: 'contain',
                display: 'block',
              }}
            />
            <span>PixelRush</span>
          </Link>

          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              fontWeight: 700,
              color: '#DC2626',
              letterSpacing: '0.04em',
            }}
          >
            // ADMIN
          </span>
        </div>

        {/* Center: Clean Underline Nav Tabs */}
        <nav
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            overflowX: 'auto',
            padding: '4px 0',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
          }}
        >
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                padding: '6px 10px',
                fontSize: '12px',
                fontFamily: 'var(--font-mono)',
                fontWeight: isActive ? 700 : 500,
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                borderBottom: isActive ? '2px solid var(--accent)' : '2px solid transparent',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                transition: 'all 0.15s ease',
              })}
            >
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Right: Authenticated Admin Info & Logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexShrink: 0 }}>
          {admin && (
            <div
              onClick={handleProfileClick}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                whiteSpace: 'nowrap',
                cursor: 'pointer',
                padding: '4px 8px',
                borderRadius: '6px',
              }}
            >
              <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{admin.name}</span>
              <span style={{ color: 'var(--accent)', fontWeight: 700 }}>
                [{admin.role === 'SUPER_ADMIN' ? 'SUPER' : 'OPS'}]
              </span>
            </div>
          )}

          <button
            onClick={handleLogout}
            style={{
              padding: '6px 12px',
              background: 'transparent',
              border: '1px solid var(--border)',
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              fontWeight: 600,
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            Logout
          </button>
        </div>
      </div>

      <HijackUnlockModal
        isOpen={showHijackModal}
        onClose={() => setShowHijackModal(false)}
        onSuccess={() => navigate('/pixelmasters/hijacking')}
      />
    </header>
  );
};
