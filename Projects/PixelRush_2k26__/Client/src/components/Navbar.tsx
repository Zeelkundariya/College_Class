import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useMinecraft } from '../context/MinecraftContext';
import { useCountdownStatus } from './Countdown';

interface NavbarProps {
  isVisible?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ isVisible = false }) => {
  const [activeSection, setActiveSection] = useState<string>('about');
  const location = useLocation();
  const navigate = useNavigate();
  const { isMinecraftMode } = useMinecraft();
  const { registrationsOpen } = useCountdownStatus();

  const isTermsPage = location.pathname === '/terms';

  useEffect(() => {
    if (isTermsPage) return;

    const sectionIds = [
      'about',
      'countdown',
      'timeline',
      'presentation',
      'rules-cards',
      'faq',
    ];

    const handleScroll = () => {
      const scrollPosition = window.scrollY + 140;
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          const top = rect.top + window.scrollY;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(id === 'presentation' ? 'rules-cards' : id);
            return;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isTermsPage]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    if (isTermsPage) {
      navigate(`/#${targetId}`);
      setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          const rect = el.getBoundingClientRect();
          const targetScroll = rect.top + window.scrollY - 60;
          window.scrollTo({ top: targetScroll, behavior: 'smooth' });
        }
      }, 100);
    } else {
      const el = document.getElementById(targetId);
      if (el) {
        const rect = el.getBoundingClientRect();
        const targetScroll = rect.top + window.scrollY - 60;
        window.scrollTo({ top: targetScroll, behavior: 'smooth' });
        window.history.pushState(null, '', `#${targetId}`);
      }
    }
  };

  const shouldShow = isTermsPage || isVisible;

  return (
    <header
      className={isMinecraftMode ? 'mc-header-bar' : ''}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: 'var(--nav-height)',
        zIndex: 100,
        background: isMinecraftMode ? undefined : 'rgba(9, 10, 15, 0.92)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: isMinecraftMode ? '4px solid #000000' : '1px solid var(--border)',
        boxShadow: isMinecraftMode ? '0px 4px 16px rgba(0,0,0,0.85)' : '0 4px 20px rgba(0, 0, 0, 0.3)',
        display: 'flex',
        alignItems: 'center',
        transform: shouldShow ? 'translateY(0)' : 'translateY(-100%)',
        opacity: shouldShow ? 1 : 0,
        pointerEvents: shouldShow ? 'auto' : 'none',
        transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.25s ease',
      }}
      aria-hidden={!shouldShow}
    >
      <div
        className="container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
          gap: '16px',
        }}
      >
        {/* Left Side: PixelRush | Codinggita */}
        <Link
          to="/"
          onClick={() => {
            if (!isTermsPage) {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            textDecoration: 'none',
            flexShrink: 0,
          }}
          aria-label="PixelRush | Codinggita"
        >
          <img
            src="/pixelrush_logo.png"
            alt="PixelRush"
            style={{
              width: '26px',
              height: '26px',
              objectFit: 'contain',
              display: 'block',
            }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                fontFamily: 'var(--font-sans)',
                fontWeight: 800,
                fontSize: '16px',
                letterSpacing: '-0.02em',
                color: '#FFFFFF',
              }}
            >
              PixelRush
            </span>
            <span style={{ color: '#4A5568', fontSize: '14px', fontWeight: 300 }}>|</span>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '12px',
                color: 'var(--accent-amber, #FFAA00)',
                fontWeight: 600,
                letterSpacing: '0.04em',
              }}
            >
              Codinggita
            </span>
          </div>
        </Link>

        {/* Center: Navigation Links */}
        <nav
          className="nav-menu"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: isMinecraftMode ? '20px' : '28px',
            margin: '0 auto',
            justifyContent: 'center',
          }}
          aria-label="Main Navigation"
        >
          {[
            { id: 'about', label: 'About' },
            { id: 'timeline', label: 'Timeline' },
            { id: 'rules-cards', label: 'Rules' },
            { id: 'faq', label: 'FAQ' },
          ].map((item) => {
            const isActive = !isTermsPage && (activeSection === item.id || (item.id === 'rules-cards' && activeSection === 'rules'));
            return (
              <a
                key={item.id}
                href={`/#${item.id}`}
                onClick={(e) => handleNavClick(e, item.id)}
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '13px',
                  fontWeight: isActive ? 700 : 500,
                  color: isActive
                    ? (isMinecraftMode ? '#FFAA00' : 'var(--text-primary)')
                    : (isMinecraftMode ? '#CBD5E1' : 'var(--text-secondary)'),
                  textDecoration: 'none',
                  position: 'relative',
                  padding: '8px 6px',
                  transition: 'color 0.15s ease',
                  whiteSpace: 'nowrap',
                  letterSpacing: '0.04em',
                }}
              >
                {item.label}
                {isActive && (
                  <span
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      height: isMinecraftMode ? '3px' : '2px',
                      background: isMinecraftMode ? '#FFAA00' : 'var(--accent-amber)',
                      boxShadow: isMinecraftMode ? '0 0 6px #FFAA00' : 'none',
                    }}
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Right Side: Team Login Operated by the admin panel */}
        <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center' }}>
          <button
            type="button"
            onClick={() => navigate('/login')}
            title={registrationsOpen ? 'Team Login - Active' : 'Team Login - Operated by Admin Panel'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: registrationsOpen
                ? 'linear-gradient(180deg, rgba(255, 170, 0, 0.16) 0%, rgba(18, 20, 28, 0.95) 100%)'
                : 'rgba(18, 20, 28, 0.85)',
              border: registrationsOpen
                ? '1px solid rgba(255, 170, 0, 0.5)'
                : '1px solid rgba(255, 255, 255, 0.15)',
              padding: '7px 14px',
              borderRadius: '6px',
              color: registrationsOpen ? '#FFAA00' : '#CBD5E1',
              fontFamily: 'var(--font-mono)',
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '0.04em',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: registrationsOpen ? '0 0 12px rgba(255, 170, 0, 0.15)' : 'none',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#FFAA00';
              e.currentTarget.style.color = '#FFAA00';
              e.currentTarget.style.boxShadow = '0 0 16px rgba(255, 170, 0, 0.25)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = registrationsOpen ? 'rgba(255, 170, 0, 0.5)' : 'rgba(255, 255, 255, 0.15)';
              e.currentTarget.style.color = registrationsOpen ? '#FFAA00' : '#CBD5E1';
              e.currentTarget.style.boxShadow = registrationsOpen ? '0 0 12px rgba(255, 170, 0, 0.15)' : 'none';
            }}
          >
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: registrationsOpen ? '#10B981' : '#EAB308',
                boxShadow: registrationsOpen ? '0 0 6px #10B981' : '0 0 6px #EAB308',
                display: 'inline-block',
              }}
            />
            <span>Team Login</span>
            <span
              style={{
                fontSize: '9.5px',
                color: registrationsOpen ? '#10B981' : '#94A3B8',
                fontWeight: 600,
                background: registrationsOpen ? 'rgba(16, 185, 129, 0.12)' : 'rgba(255, 255, 255, 0.06)',
                border: registrationsOpen ? '1px solid rgba(16, 185, 129, 0.25)' : '1px solid rgba(255, 255, 255, 0.08)',
                padding: '2px 6px',
                borderRadius: '3px',
                letterSpacing: '0.02em',
              }}
            >
              {registrationsOpen ? 'Live' : 'Admin Gated'}
            </span>
          </button>
        </div>
      </div>

      <style>{`
        @media (max-width: 960px) {
          .nav-menu {
            display: none !important;
          }
        }
      `}</style>
    </header>
  );
};
