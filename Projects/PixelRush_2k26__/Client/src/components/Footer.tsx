import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    // If we're on the home page, smooth scroll
    if (window.location.pathname === '/' || window.location.pathname === '') {
      e.preventDefault();
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        window.history.pushState(null, '', `#${targetId}`);
      }
    }
  };

  return (
    <footer
      style={{
        background: 'var(--panel-bg)',
        borderTop: '1px solid var(--border)',
        padding: '72px 0 36px',
      }}
    >
      <div className="container">
        {/* Three-Column Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '48px 36px',
            paddingBottom: '48px',
            borderBottom: '1px solid var(--border)',
          }}
        >
          {/* Column 1: Brand & Tagline & Socials */}
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontFamily: 'var(--font-mono)',
                fontSize: '18px',
                fontWeight: 700,
                color: 'var(--text-primary)',
                marginBottom: '12px',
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
            </div>
            <p
              style={{
                fontSize: '14px',
                color: 'var(--text-secondary)',
                lineHeight: 1.6,
                marginBottom: '20px',
                maxWidth: '320px',
              }}
            >
              CodingGita's design × code hackathon. A rigorous test of whether UI/UX interfaces
              actually survive the leap from Figma into production markup.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '12px',
                fontWeight: 700,
                color: 'var(--text-primary)',
                letterSpacing: '0.06em',
                marginBottom: '16px',
              }}
            >
              QUICK LINKS
            </div>
            <ul
              style={{
                listStyle: 'none',
                padding: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                fontSize: '14px',
              }}
            >
              {[
                { id: 'about', label: 'About' },
                { id: 'timeline', label: 'Timeline' },
                { id: 'rules-cards', label: 'Rules' },
                { id: 'faq', label: 'FAQ' },
                { id: 'register', label: 'Register' },
              ].map((link) => (
                <li key={link.id}>
                  <a
                    href={`/#${link.id}`}
                    onClick={(e) => handleAnchorClick(e, link.id)}
                    style={{
                      color: 'var(--text-secondary)',
                      textDecoration: 'none',
                      transition: 'color 0.15s ease',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--accent-amber-dark)')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Contact & Venue */}
          <div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '12px',
                fontWeight: 700,
                color: 'var(--text-primary)',
                letterSpacing: '0.08em',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  background: 'var(--accent-amber)',
                  borderRadius: '1px',
                  display: 'inline-block',
                }}
              />
              CONTACT US
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Committee Helpline - Sleek Dark Panel */}
              <div
                style={{
                  background: '#121215',
                  border: '1px solid #27272a',
                  borderRadius: '2px',
                  padding: '14px 16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    paddingBottom: '8px',
                    borderBottom: '1px solid #27272a',
                  }}
                >
                  <span style={{ fontSize: '13px' }}>📞</span>
                  <span
                    style={{
                      color: '#FFAA00',
                      fontSize: '9.5px',
                      fontFamily: 'var(--mc-font)',
                      letterSpacing: '0.06em',
                    }}
                  >
                    HACKATHON COMMITTEE
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <a
                    href="tel:+918200250915"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      backgroundColor: '#18181c',
                      border: '1px solid #27272a',
                      padding: '8px 12px',
                      textDecoration: 'none',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#FFAA00';
                      e.currentTarget.style.backgroundColor = '#202024';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = '#27272a';
                      e.currentTarget.style.backgroundColor = '#18181c';
                    }}
                  >
                    <span
                      style={{
                        fontFamily: 'var(--mc-font)',
                        fontSize: '10px',
                        color: '#55FFFF',
                        letterSpacing: '0.5px',
                      }}
                    >
                      +91 82002 50915
                    </span>
                    <span
                      style={{
                        fontFamily: 'var(--mc-font)',
                        fontSize: '8px',
                        color: '#55FF55',
                        backgroundColor: 'rgba(85, 255, 85, 0.1)',
                        padding: '2px 6px',
                        border: '1px solid rgba(85, 255, 85, 0.2)',
                      }}
                    >
                      CALL
                    </span>
                  </a>

                  <a
                    href="tel:+919714860362"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      backgroundColor: '#18181c',
                      border: '1px solid #27272a',
                      padding: '8px 12px',
                      textDecoration: 'none',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#FFAA00';
                      e.currentTarget.style.backgroundColor = '#202024';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = '#27272a';
                      e.currentTarget.style.backgroundColor = '#18181c';
                    }}
                  >
                    <span
                      style={{
                        fontFamily: 'var(--mc-font)',
                        fontSize: '10px',
                        color: '#55FFFF',
                        letterSpacing: '0.5px',
                      }}
                    >
                      +91 97148 60362
                    </span>
                    <span
                      style={{
                        fontFamily: 'var(--mc-font)',
                        fontSize: '8px',
                        color: '#55FF55',
                        backgroundColor: 'rgba(85, 255, 85, 0.1)',
                        padding: '2px 6px',
                        border: '1px solid rgba(85, 255, 85, 0.2)',
                      }}
                    >
                      CALL
                    </span>
                  </a>
                </div>
              </div>

              {/* Campus Address - Sleek Dark Panel */}
              <div
                style={{
                  background: '#121215',
                  border: '1px solid #27272a',
                  borderRadius: '2px',
                  padding: '14px 16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    paddingBottom: '8px',
                    borderBottom: '1px solid #27272a',
                  }}
                >
                  <span style={{ fontSize: '13px' }}>📍</span>
                  <span
                    style={{
                      color: '#FFAA00',
                      fontSize: '9.5px',
                      fontFamily: 'var(--mc-font)',
                      letterSpacing: '0.06em',
                    }}
                  >
                    CAMPUS ADDRESS
                  </span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '5px',
                    lineHeight: 1.5,
                  }}
                >
                  <div
                    style={{
                      fontWeight: 700,
                      color: '#FFFFFF',
                      fontFamily: 'var(--mc-font)',
                      fontSize: '9.5px',
                      letterSpacing: '0.3px',
                      lineHeight: 1.4,
                    }}
                  >
                    Shree Swaminarayan Vishwamangal Gurukul
                  </div>
                  <div style={{ color: '#A1A1AA', fontFamily: 'var(--font-sans)', fontSize: '13px' }}>
                    Ahmedabad-Mehsana Highway, Saij, Kalol
                  </div>
                  <div style={{ color: '#A1A1AA', fontFamily: 'var(--font-sans)', fontSize: '13px' }}>
                    Gandhinagar, Gujarat - 382725
                  </div>
                </div>

                <div style={{ paddingTop: '8px', borderTop: '1px solid #27272a' }}>
                  <a
                    href="https://maps.google.com/?q=Shree+Swaminarayan+Vishwamangal+Gurukul,+Saij,+Kalol,+Gandhinagar+382725"
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: '#18181c',
                      border: '1px solid #27272a',
                      padding: '6px 12px',
                      fontFamily: 'var(--mc-font)',
                      fontSize: '9px',
                      color: '#55FFFF',
                      textDecoration: 'none',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#202024';
                      e.currentTarget.style.color = '#FFFF55';
                      e.currentTarget.style.borderColor = '#FFAA00';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = '#18181c';
                      e.currentTarget.style.color = '#55FFFF';
                      e.currentTarget.style.borderColor = '#27272a';
                    }}
                  >
                    <span>OPEN IN GOOGLE MAPS</span>
                    <span style={{ fontSize: '11px' }}>↗</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          style={{
            paddingTop: '28px',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '16px',
            fontFamily: 'var(--font-mono)',
            fontSize: '12px',
            color: 'var(--text-muted)',
          }}
        >
          <div>© 2026 CodingGita. All Rights Reserved.</div>
          <div style={{ display: 'flex', gap: '24px' }}>
            <span style={{ color: 'var(--text-muted)', cursor: 'default' }}>Privacy Policy</span>
            <Link
              to="/terms"
              style={{
                color: 'var(--text-primary)',
                textDecoration: 'underline',
                cursor: 'pointer',
              }}
            >
              Terms & Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
