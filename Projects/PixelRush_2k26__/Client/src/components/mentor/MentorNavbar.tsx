import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useMentorAuth } from '../../context/MentorAuthContext';

export const MentorNavbar: React.FC = () => {
  const { mentor, activeTicketsCount, logout, openDrawer } = useMentorAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/pixelmento/login');
  };

  const navLinks = [
    { to: '/pixelmento/dashboard', label: 'SOS Queue', badge: activeTicketsCount, end: true },
    { to: '/pixelmento/dashboard/evaluate', label: 'Evaluations', end: false },
    { to: '/pixelmento/dashboard/teams', label: 'Floor Directory', end: false },
    { to: '/pixelmento/dashboard/leaderboard', label: 'Leaderboard', end: false },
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
        {/* Left: Brand + Mentor Indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
          <Link
            to="/pixelmento/dashboard"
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
              color: '#0284C7',
              letterSpacing: '0.04em',
            }}
          >
            // MENTOR
          </span>
        </div>

        {/* Center: Main Navigation Tabs */}
        <nav
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'nowrap',
            overflowX: 'auto',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            padding: '4px 0',
          }}
        >
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              style={({ isActive }) => ({
                fontFamily: 'var(--font-mono)',
                fontSize: '12px',
                fontWeight: isActive ? 700 : 500,
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                textDecoration: 'none',
                padding: '6px 4px',
                borderBottom: isActive ? '2px solid #0284C7' : '2px solid transparent',
                background: 'transparent',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                whiteSpace: 'nowrap',
                transition: 'all 0.15s ease',
              })}
            >
              <span>{link.label}</span>
              {Boolean(link.badge && link.badge > 0) && (
                <span
                  style={{
                    background: '#991B1B',
                    color: '#FFFFFF',
                    fontSize: '10px',
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 700,
                    padding: '1px 5px',
                    lineHeight: '12px',
                    borderRadius: '4px',
                  }}
                >
                  {link.badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right: PS Reference Drawer + Mentor Profile with Avatar + Logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
          {/* Problem Statement Drawer Toggle */}
          <button
            onClick={openDrawer}
            title="Open Problem Statement Reference Sheet"
            className="mentor-ps-btn"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              fontWeight: 600,
              padding: '6px 10px',
              background: 'transparent',
              border: '1px solid var(--border)',
              borderRadius: '6px',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              whiteSpace: 'nowrap',
            }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
            <span className="mentor-ps-label">Statements</span>
          </button>

          {/* Mentor Profile with Avatar */}
          {mentor && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                whiteSpace: 'nowrap',
              }}
              title={mentor.track ? `Track: ${mentor.track}` : undefined}
            >
              <div
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  border: '1.5px solid #0284C7',
                  overflow: 'hidden',
                  background: '#E0F2FE',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {mentor.avatar ? (
                  <img
                    src={mentor.avatar}
                    alt={mentor.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={(e) => {
                      (e.currentTarget as HTMLElement).style.display = 'none';
                      const p = (e.currentTarget as HTMLElement).parentElement;
                      if (p) p.innerText = mentor.name?.slice(0, 2).toUpperCase() || 'M';
                    }}
                  />
                ) : (
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#0284C7' }}>
                    {mentor.name?.slice(0, 2).toUpperCase()}
                  </span>
                )}
              </div>
              <span className="mentor-nav-name" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                {mentor.name}
              </span>
              {mentor.university && (
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '10px',
                    fontWeight: 700,
                    padding: '2px 6px',
                    borderRadius: '4px',
                    background: mentor.university === 'Swarnim' ? '#EFF6FF' : '#FEF3C7',
                    color: mentor.university === 'Swarnim' ? '#1D4ED8' : '#B45309',
                    border: `1px solid ${mentor.university === 'Swarnim' ? '#BFDBFE' : '#FDE68A'}`,
                  }}
                  title={mentor.university === 'Swarnim' ? 'Swarnim University' : 'Swaminarayan University (SU)'}
                >
                  {mentor.university === 'Swarnim' ? 'Swarnim' : 'SU'}
                </span>
              )}
              {mentor.track && (
                <span className="mentor-nav-track" style={{ color: 'var(--text-muted)' }}>
                  ({mentor.track.length > 18 ? mentor.track.slice(0, 16) + '...' : mentor.track})
                </span>
              )}
            </div>
          )}

          {/* Logout */}
          <button
            onClick={handleLogout}
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              fontWeight: 600,
              padding: '6px 12px',
              background: 'transparent',
              border: '1px solid var(--border)',
              borderRadius: '6px',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            Logout
          </button>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .mentor-nav-track {
            display: none !important;
          }
          .mentor-ps-label {
            display: none !important;
          }
        }
        @media (max-width: 520px) {
          .mentor-nav-name {
            display: none !important;
          }
        }
      `}</style>
    </header>
  );
};
