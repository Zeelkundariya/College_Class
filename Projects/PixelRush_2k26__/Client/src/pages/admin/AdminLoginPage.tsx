import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';

export const AdminLoginPage: React.FC = () => {
  const { login, isAuthenticated } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/pixelmasters/dashboard';

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/pixelmasters/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      await login(email.trim(), password.trim());
      navigate(from, { replace: true });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Invalid administrative credentials.';
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="admin-login-page"
      style={{
        minHeight: '100vh',
        width: '100%',
        backgroundColor: '#F3EFE6',
        backgroundImage: "url('/admin_panel.png')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        padding: '40px clamp(20px, 7vw, 120px)',
        boxSizing: 'border-box',
        position: 'relative',
        overflowX: 'hidden',
      }}
    >
      {/* ─── Floating Right-Side Login Card ─── */}
      <div
        className="admin-login-card"
        style={{
          width: '100%',
          maxWidth: '400px',
          background: 'rgba(255, 255, 255, 0.96)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderRadius: '24px',
          padding: '38px 34px',
          boxShadow: '0 24px 60px rgba(45, 35, 20, 0.12), 0 4px 20px rgba(0, 0, 0, 0.05)',
          border: '1px solid rgba(255, 255, 255, 0.9)',
          position: 'relative',
          boxSizing: 'border-box',
          animation: 'cardFadeIn 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Golden Hand-Drawn Crown Doodle (Top-Right) */}
        <svg
          width="44"
          height="34"
          viewBox="0 0 44 34"
          fill="none"
          stroke="#D97706"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            position: 'absolute',
            top: '-24px',
            right: '-16px',
            transform: 'rotate(18deg)',
            pointerEvents: 'none',
          }}
        >
          <path d="M4 28 L8 10 L19 20 L28 4 L36 20 L40 10 L42 28 Z" />
        </svg>

        {/* Green Burst Ray Doodle (Bottom-Right) */}
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          stroke="#2D6A4F"
          strokeWidth="2.4"
          strokeLinecap="round"
          style={{
            position: 'absolute',
            bottom: '-24px',
            right: '-16px',
            pointerEvents: 'none',
          }}
        >
          <line x1="18" y1="32" x2="18" y2="24" />
          <line x1="28" y1="28" x2="22" y2="22" />
          <line x1="32" y1="18" x2="24" y2="18" />
        </svg>

        {/* Top Green </> Icon */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            marginBottom: '10px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#2D6A4F',
            }}
          >
            <svg
              width="44"
              height="36"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#2D6A4F"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="16 18 22 12 16 6" />
              <polyline points="8 6 2 12 8 18" />
            </svg>
          </div>
        </div>

        {/* Card Header */}
        <div style={{ textAlign: 'center', marginBottom: '26px' }}>
          <h1
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '24px',
              fontWeight: 800,
              color: '#1E1E1E',
              margin: '0 0 6px 0',
              letterSpacing: '-0.025em',
            }}
          >
            Admin Login
          </h1>
          <p
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '13px',
              color: '#757575',
              lineHeight: 1.45,
              margin: 0,
            }}
          >
            Enter your credentials to access the hackathon admin panel.
          </p>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div
            style={{
              padding: '10px 14px',
              background: '#FEF2F2',
              border: '1px solid #FCA5A5',
              borderRadius: '10px',
              color: '#991B1B',
              fontSize: '12px',
              fontFamily: 'var(--font-sans)',
              marginBottom: '20px',
              textAlign: 'center',
            }}
          >
            {errorMsg}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit}>
          {/* Input 1: Email or Username */}
          <div style={{ position: 'relative', marginBottom: '16px' }}>
            <div
              style={{
                position: 'absolute',
                left: '16px',
                top: '50%',
                transform: 'translateY(-50%)',
                pointerEvents: 'none',
                display: 'flex',
                alignItems: 'center',
                color: '#8A857D',
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>
            <input
              id="admin-email"
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email or Username"
              required
              autoFocus
              style={{
                width: '100%',
                padding: '14px 16px 14px 46px',
                borderRadius: '12px',
                border: '1px solid #EBE4D8',
                background: '#FAF7F0',
                fontFamily: 'var(--font-sans)',
                fontSize: '14px',
                color: '#1E1E1E',
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#2D6A4F';
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(45, 106, 79, 0.12)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = '#EBE4D8';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
          </div>

          {/* Input 2: Password */}
          <div style={{ position: 'relative', marginBottom: '24px' }}>
            <div
              style={{
                position: 'absolute',
                left: '16px',
                top: '50%',
                transform: 'translateY(-50%)',
                pointerEvents: 'none',
                display: 'flex',
                alignItems: 'center',
                color: '#8A857D',
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>

            <input
              id="admin-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              required
              style={{
                width: '100%',
                padding: '14px 46px 14px 46px',
                borderRadius: '12px',
                border: '1px solid #EBE4D8',
                background: '#FAF7F0',
                fontFamily: 'var(--font-sans)',
                fontSize: '14px',
                color: '#1E1E1E',
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#2D6A4F';
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(45, 106, 79, 0.12)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = '#EBE4D8';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />

            {/* Show/Hide Password Eye Button */}
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              style={{
                position: 'absolute',
                right: '14px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: '#8A857D',
                padding: '4px',
                display: 'flex',
                alignItems: 'center',
                outline: 'none',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#2D6A4F')}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#8A857D')}
            >
              {showPassword ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>

          {/* Green Submit Button: Login → */}
          <button
            type="submit"
            disabled={submitting}
            style={{
              width: '100%',
              padding: '14px 20px',
              borderRadius: '10px',
              background: submitting ? '#3D7A5E' : '#2D6A4F',
              color: '#FFFFFF',
              border: 'none',
              fontFamily: 'var(--font-sans)',
              fontSize: '15px',
              fontWeight: 600,
              cursor: submitting ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 4px 14px rgba(45, 106, 79, 0.28)',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              if (!submitting) {
                e.currentTarget.style.background = '#245640';
                e.currentTarget.style.boxShadow = '0 6px 18px rgba(45, 106, 79, 0.38)';
                e.currentTarget.style.transform = 'translateY(-1px)';
              }
            }}
            onMouseLeave={(e) => {
              if (!submitting) {
                e.currentTarget.style.background = '#2D6A4F';
                e.currentTarget.style.boxShadow = '0 4px 14px rgba(45, 106, 79, 0.28)';
                e.currentTarget.style.transform = 'translateY(0)';
              }
            }}
          >
            {submitting ? (
              <span>Authenticating...</span>
            ) : (
              <>
                <span>Login</span>
                <span style={{ fontSize: '17px' }}>→</span>
              </>
            )}
          </button>
        </form>

        {/* Return to Public Hub */}
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <Link
            to="/"
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '12px',
              color: '#8A857D',
              textDecoration: 'none',
              transition: 'color 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#1E1E1E')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#8A857D')}
          >
            ← Return to PixelRush Public Hub
          </Link>
        </div>
      </div>

      {/* Responsive Stacking CSS */}
      <style>{`
        @keyframes cardFadeIn {
          from {
            opacity: 0;
            transform: translateY(16px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 860px) {
          .admin-login-page {
            justify-content: center !important;
            padding: 32px 16px !important;
          }
          .admin-login-card {
            max-width: 100% !important;
          }
        }
      `}</style>
    </div>
  );
};
