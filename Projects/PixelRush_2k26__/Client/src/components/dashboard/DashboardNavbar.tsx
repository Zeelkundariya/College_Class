import React, { useState, useRef, useEffect } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useMinecraft } from '../../context/MinecraftContext';

export const DashboardNavbar: React.FC = () => {
  const { member, team, announcements, unreadCount, logout, markAnnouncementsRead } = useAuth();
  const { isMinecraftMode, toggleMinecraftMode, isMuted, toggleMute } = useMinecraft();
  const [showBellDropdown, setShowBellDropdown] = useState<boolean>(false);
  const bellRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) {
        setShowBellDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggleBell = () => {
    const nextState = !showBellDropdown;
    setShowBellDropdown(nextState);
    if (nextState) {
      markAnnouncementsRead();
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navLinks = [
    { to: '/dashboard', label: 'Home', end: true },
    { to: '/dashboard/problem-statements', label: 'Problem Statements', end: false },
    { to: '/dashboard/submission', label: 'Submission', end: false },
    { to: '/dashboard/rules', label: 'Rules', end: false },
    { to: '/dashboard/live-feed', label: 'Live Feed', end: false },
  ];

  return (
    <header
      className={isMinecraftMode ? 'mc-header-bar' : ''}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '60px',
        background: isMinecraftMode ? undefined : 'rgba(250, 248, 245, 0.85)',
        backdropFilter: isMinecraftMode ? undefined : 'blur(16px)',
        WebkitBackdropFilter: isMinecraftMode ? undefined : 'blur(16px)',
        borderBottom: isMinecraftMode ? '4px solid #000000' : '1px solid var(--border)',
        boxShadow: isMinecraftMode ? '0px 4px 16px rgba(0,0,0,0.85)' : undefined,
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <div
        className="container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
        }}
      >
        {/* Left: Brand + Label */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <Link
            to="/dashboard"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontFamily: 'var(--font-mono)',
              fontSize: '16px',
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
            PixelRush
          </Link>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              fontWeight: 700,
              color: 'var(--accent-amber-dark)',
              letterSpacing: '0.04em',
            }}
          >
            // TEAM DASHBOARD
          </span>
        </div>

        {/* Center: Navigation Links */}
        <nav
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '24px',
          }}
          className="dashboard-nav-links"
        >
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              style={({ isActive }) => ({
                fontFamily: 'var(--font-mono)',
                fontSize: '13px',
                fontWeight: isActive ? 700 : 500,
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                textDecoration: 'none',
                padding: '8px 0',
                position: 'relative',
                transition: 'color 0.15s ease',
              })}
            >
              {({ isActive }) => (
                <>
                  {link.label}
                  {isActive && (
                    <span
                      style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: '2px',
                        background: 'var(--accent-amber)',
                      }}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right: Notification Bell + Member Info + Logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {/* Notification Bell */}
          <div ref={bellRef} style={{ position: 'relative' }}>
            <button
              type="button"
              onClick={handleToggleBell}
              aria-label="Announcements"
              style={{
                background: showBellDropdown ? 'var(--panel-alt)' : 'transparent',
                border: '1px solid var(--border)',
                width: '34px',
                height: '34px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: 'var(--text-primary)',
                position: 'relative',
                transition: 'border-color 0.15s ease',
              }}
            >
              {/* Line-drawn technical bell icon */}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>

              {/* Amber unread dot / counter */}
              {unreadCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '-4px',
                    right: '-4px',
                    width: '16px',
                    height: '16px',
                    background: 'var(--accent-amber)',
                    color: '#FFFFFF',
                    borderRadius: '50%',
                    fontSize: '10px',
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Dropdown panel */}
            {showBellDropdown && (
              <div
                style={{
                  position: 'absolute',
                  top: '42px',
                  right: 0,
                  width: '340px',
                  background: 'var(--panel-bg)',
                  border: '1px solid var(--border)',
                  boxShadow: 'none',
                  padding: '16px',
                  zIndex: 110,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingBottom: '10px',
                    borderBottom: '1px solid var(--border)',
                    marginBottom: '12px',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '11px',
                      fontWeight: 700,
                      color: 'var(--text-primary)',
                      letterSpacing: '0.06em',
                    }}
                  >
                    COMMITTEE ANNOUNCEMENTS
                  </span>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      color: 'var(--text-muted)',
                    }}
                  >
                    POLLING LIVE
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '320px', overflowY: 'auto' }}>
                  {announcements.length === 0 ? (
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', textAlign: 'center', padding: '16px 0' }}>
                      No announcements posted yet.
                    </div>
                  ) : (
                    announcements.map((item) => (
                      <div
                        key={item.id}
                        style={{
                          background: 'var(--bg)',
                          border: '1px solid var(--border)',
                          padding: '10px 12px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                          <span
                            style={{
                              fontFamily: 'var(--font-mono)',
                              fontSize: '10px',
                              fontWeight: 700,
                              color: item.level === 'WARNING' ? 'var(--accent-amber-dark)' : 'var(--text-primary)',
                            }}
                          >
                            {item.title}
                          </span>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-muted)' }}>
                            {item.timestamp}
                          </span>
                        </div>
                        <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                          {item.message}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Member Profile Badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ textAlign: 'right' }}>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  lineHeight: 1.2,
                }}
              >
                {member?.name || 'Student'}
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '10px',
                  color: member?.role === 'LEADER' ? 'var(--accent-amber-dark)' : 'var(--accent-cyan)',
                  fontWeight: 600,
                }}
              >
                {member?.role === 'LEADER' ? '[TEAM LEADER]' : '[MEMBER]'} · {team?.teamId}
              </div>
            </div>

            {/* Sound Toggle */}
            <button
              type="button"
              onClick={toggleMute}
              className={isMinecraftMode ? 'mc-button' : ''}
              title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
              style={{
                padding: '5px 8px',
                fontSize: '11px',
                cursor: 'pointer',
                background: !isMinecraftMode ? 'var(--panel-alt)' : undefined,
                border: !isMinecraftMode ? '1px solid var(--border)' : undefined,
                borderRadius: !isMinecraftMode ? '4px' : undefined,
              }}
            >
              {isMuted ? '🔇' : '🎵'}
            </button>

            {/* Minecraft Toggle */}
            <button
              type="button"
              onClick={toggleMinecraftMode}
              className={isMinecraftMode ? 'mc-button' : ''}
              title="Toggle Minecraft Mode"
              style={{
                padding: '5px 9px',
                fontSize: '10px',
                fontWeight: 700,
                cursor: 'pointer',
                background: !isMinecraftMode ? '#D97706' : undefined,
                color: !isMinecraftMode ? '#FFFFFF' : undefined,
                border: !isMinecraftMode ? '1px solid #B45309' : undefined,
                borderRadius: !isMinecraftMode ? '4px' : undefined,
              }}
            >
              ⛏️ {isMinecraftMode ? 'MC: ON' : 'MC'}
            </button>

            {/* Logout button */}
            <button
              type="button"
              onClick={handleLogout}
              className={isMinecraftMode ? 'mc-button' : ''}
              style={{
                background: !isMinecraftMode ? 'none' : undefined,
                border: !isMinecraftMode ? '1px solid var(--border)' : undefined,
                padding: '6px 10px',
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                fontWeight: 600,
                color: !isMinecraftMode ? 'var(--text-muted)' : undefined,
                cursor: 'pointer',
                transition: 'color 0.15s ease, border-color 0.15s ease',
              }}
              onMouseEnter={(e) => {
                if (!isMinecraftMode) {
                  e.currentTarget.style.color = '#991B1B';
                  e.currentTarget.style.borderColor = '#991B1B';
                }
              }}
              onMouseLeave={(e) => {
                if (!isMinecraftMode) {
                  e.currentTarget.style.color = 'var(--text-muted)';
                  e.currentTarget.style.borderColor = 'var(--border)';
                }
              }}
            >
              Log out
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
