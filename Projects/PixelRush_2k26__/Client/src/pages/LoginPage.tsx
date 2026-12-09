import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [teamId, setTeamId] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // If already logged in, redirect to dashboard
  React.useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Check if expired query parameter
  React.useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('expired')) {
      setErrorMsg('Your session has expired. Please authenticate again.');
    }
  }, [location]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamId.trim() || !password.trim()) {
      setErrorMsg('Please enter both your Team ID / Email and Password.');
      return;
    }

    setErrorMsg('');
    setIsSubmitting(true);
    try {
      await login(teamId.trim(), password.trim());
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Authentication failed. Please verify your credentials.';
      setErrorMsg(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="team-login-page"
      style={{
        height: '100vh',
        width: '100vw',
        backgroundColor: '#0B0C16',
        backgroundImage: "url('/pixelrush_team.jpeg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        position: 'relative',
        overflow: 'hidden',
        boxSizing: 'border-box',
      }}
    >
      {/* Subtle Top-Left Return Link (Clickable over top-left area or icon) */}
      <Link
        to="/"
        title="Return to Home"
        style={{
          position: 'absolute',
          top: '18px',
          left: '18px',
          zIndex: 10,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          padding: '6px 12px',
          background: 'rgba(10, 15, 30, 0.4)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          borderRadius: '6px',
          color: '#E2E8F0',
          fontFamily: 'Inter, -apple-system, sans-serif',
          fontSize: '11px',
          fontWeight: 600,
          textDecoration: 'none',
          transition: 'all 0.2s ease',
          opacity: 0.85,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.opacity = '1';
          e.currentTarget.style.background = 'rgba(255, 170, 0, 0.2)';
          e.currentTarget.style.borderColor = 'rgba(255, 170, 0, 0.5)';
          e.currentTarget.style.color = '#FFAA00';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.opacity = '0.85';
          e.currentTarget.style.background = 'rgba(10, 15, 30, 0.4)';
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)';
          e.currentTarget.style.color = '#E2E8F0';
        }}
      >
        <span>←</span>
        <span>Home</span>
      </Link>

      {/* Floating Glass Theme Team Login Card */}
      <div
        className="team-login-card"
        style={{
          position: 'absolute',
          right: '12px',
          top: '63%',
          transform: 'translateY(-50%)',
          width: '100%',
          maxWidth: '305px',
          background: 'rgba(0, 0, 0, 0.88)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderRadius: '14px',
          padding: '22px 18px',
          border: '1.2px solid rgba(255, 255, 255, 0.14)',
          boxShadow:
            '0 25px 60px -10px rgba(0, 0, 0, 0.95), 0 0 30px -5px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.12)',
          zIndex: 5,
          boxSizing: 'border-box',
          animation: 'cardFadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Header: Reduced & Clean TEAM LOGIN */}
        <div style={{ marginBottom: '16px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '6px',
              whiteSpace: 'nowrap',
            }}
          >
            {/* Yellow Team Icon */}
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="#FBBF24"
              style={{ flexShrink: 0 }}
            >
              <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
            </svg>
            <div
              className="team-login-header-title"
              style={{
                fontFamily: '"Press Start 2P", monospace',
                fontSize: '12px',
                fontWeight: 700,
                color: '#FFFFFF',
                margin: 0,
                letterSpacing: '0.04em',
                textShadow: '2px 2px 0px rgba(0, 0, 0, 0.95)',
                whiteSpace: 'nowrap',
                lineHeight: 1.2,
              }}
            >
              TEAM LOGIN
            </div>
          </div>

          <div
            style={{
              fontFamily: 'Inter, -apple-system, sans-serif',
              fontSize: '11.5px',
              color: '#7DB5F2',
              lineHeight: 1.4,
            }}
          >
            <div>Welcome back, Innovators!</div>
            <div>Continue your journey.</div>
          </div>
        </div>

        {/* Error Alert if any */}
        {errorMsg && (
          <div
            style={{
              background: 'rgba(239, 68, 68, 0.25)',
              border: '1px solid rgba(239, 68, 68, 0.5)',
              borderRadius: '6px',
              padding: '7px 9px',
              marginBottom: '12px',
              fontFamily: 'Inter, sans-serif',
              fontSize: '11px',
              color: '#FECACA',
              lineHeight: 1.35,
            }}
          >
            {errorMsg}
          </div>
        )}

        {/* Exact 2-Field Form: Team ID / Email & Password */}
        <form onSubmit={handleSubmit} style={{ width: '100%' }}>
          {/* Field 1: Team ID / Email */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              background: '#000000',
              border: '1.2px solid rgba(255, 255, 255, 0.18)',
              borderRadius: '7px',
              padding: '0 11px',
              height: '38px',
              marginBottom: '10px',
              boxSizing: 'border-box',
              transition: 'border-color 0.2s ease',
            }}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="#FBBF24"
              style={{ flexShrink: 0 }}
            >
              <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
            </svg>
            <input
              id="teamIdInput"
              className="team-login-field-input"
              type="text"
              placeholder="Team ID / Email"
              value={teamId}
              onChange={(e) => setTeamId(e.target.value)}
            />
          </div>

          {/* Field 2: Password */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              background: '#000000',
              border: '1.2px solid rgba(255, 255, 255, 0.18)',
              borderRadius: '7px',
              padding: '0 11px',
              height: '38px',
              marginBottom: '14px',
              boxSizing: 'border-box',
              transition: 'border-color 0.2s ease',
            }}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ flexShrink: 0 }}
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            <input
              id="passwordInput"
              className="team-login-field-input"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {/* Minecraft Grass Block Button matching reference image */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="mc-grass-login-btn"
            style={{
              width: '100%',
              height: '40px',
              position: 'relative',
              border: '1.8px solid #23160C',
              borderRadius: '7px',
              overflow: 'hidden',
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
              background: '#5D3B1C',
              boxShadow: '0 3px 0 #23160C, 0 6px 14px rgba(0, 0, 0, 0.55)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 0,
              boxSizing: 'border-box',
              transition: 'transform 0.1s ease, box-shadow 0.1s ease, filter 0.15s ease',
            }}
            onMouseDown={(e) => {
              if (!isSubmitting) {
                e.currentTarget.style.transform = 'translateY(2px)';
                e.currentTarget.style.boxShadow = '0 1px 0 #23160C, 0 3px 8px rgba(0, 0, 0, 0.4)';
              }
            }}
            onMouseUp={(e) => {
              if (!isSubmitting) {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 3px 0 #23160C, 0 6px 14px rgba(0, 0, 0, 0.55)';
              }
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.filter = 'brightness(1.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.filter = 'none';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 3px 0 #23160C, 0 6px 14px rgba(0, 0, 0, 0.55)';
            }}
          >
            {/* SVG Minecraft Grass and Dirt Texture */}
            <svg
              viewBox="0 0 280 40"
              preserveAspectRatio="none"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
              }}
            >
              <defs>
                <linearGradient id="grassGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8EDB18" />
                  <stop offset="75%" stopColor="#72B512" />
                  <stop offset="100%" stopColor="#558C0A" />
                </linearGradient>
                <linearGradient id="dirtGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6E4424" />
                  <stop offset="100%" stopColor="#502E15" />
                </linearGradient>
              </defs>

              {/* Dirt base filling the bottom */}
              <rect width="280" height="40" fill="url(#dirtGrad)" />

              {/* Dirt texture detail spots */}
              <rect x="25" y="34" width="8" height="3" fill="#3D220E" opacity="0.7" />
              <rect x="80" y="33" width="10" height="3" fill="#3D220E" opacity="0.6" />
              <rect x="155" y="34" width="12" height="3" fill="#3D220E" opacity="0.7" />
              <rect x="225" y="33" width="9" height="3" fill="#3D220E" opacity="0.6" />

              {/* Pixelated Grass Layer with droops/teeth */}
              <path
                d="
                  M 0 0 
                  L 280 0 
                  L 280 26
                  L 268 26 L 268 32 L 256 32 L 256 26
                  L 242 26 L 242 33 L 228 33 L 228 26
                  L 212 26 L 212 30 L 202 30 L 202 26
                  L 188 26 L 188 33 L 174 33 L 174 26
                  L 160 26 L 160 31 L 148 31 L 148 26
                  L 132 26 L 132 34 L 118 34 L 118 26
                  L 104 26 L 104 30 L 94 30 L 94 26
                  L 80 26 L 80 33 L 66 33 L 66 26
                  L 52 26 L 52 30 L 42 30 L 42 26
                  L 26 26 L 26 33 L 12 33 L 12 26
                  L 0 26
                  Z
                "
                fill="url(#grassGrad)"
              />

              {/* Top bevel highlight line for 3D grass feel */}
              <line x1="0" y1="1.5" x2="280" y2="1.5" stroke="#A7F42C" strokeWidth="2" opacity="0.8" />
              {/* Dark shading line along the grass baseline */}
              <line x1="0" y1="26" x2="280" y2="26" stroke="#406907" strokeWidth="1" opacity="0.5" />
            </svg>

            {/* Button Text and Pixel Arrow */}
            <div
              style={{
                position: 'relative',
                zIndex: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '7px',
              }}
            >
              <span
                style={{
                  fontFamily: '"Press Start 2P", monospace',
                  fontSize: '11px',
                  fontWeight: 700,
                  color: '#FFFFFF',
                  letterSpacing: '0.06em',
                  textShadow:
                    '2px 2px 0px #1E3A06, -1px -1px 0px #1E3A06, 1px -1px 0px #1E3A06, -1px 1px 0px #1E3A06, 0 2px 4px rgba(0,0,0,0.5)',
                }}
              >
                {isSubmitting ? 'LOGGING IN...' : 'LOGIN'}
              </span>

              {!isSubmitting && (
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 16 16"
                  fill="#FFFFFF"
                  style={{
                    filter: 'drop-shadow(2px 2px 0px #1E3A06)',
                  }}
                >
                  <rect x="0" y="7" width="11" height="2" />
                  <rect x="9" y="5" width="2" height="2" />
                  <rect x="11" y="6" width="2" height="2" />
                  <rect x="13" y="7" width="2" height="2" />
                  <rect x="11" y="8" width="2" height="2" />
                  <rect x="9" y="9" width="2" height="2" />
                </svg>
              )}
            </div>
          </button>
        </form>
      </div>

      {/* Responsive & Input Fix CSS */}
      <style>{`
        @keyframes cardFadeIn {
          from {
            opacity: 0;
            transform: translateY(-46%);
          }
          to {
            opacity: 1;
            transform: translateY(-50%);
          }
        }

        .team-login-field-input {
          background: transparent !important;
          background-color: transparent !important;
          border: none !important;
          box-shadow: none !important;
          padding: 0 !important;
          outline: none !important;
          color: #FFFFFF !important;
          font-family: Inter, -apple-system, sans-serif !important;
          font-size: 11.5px !important;
          width: 100% !important;
          height: 100% !important;
        }

        .team-login-field-input:focus {
          outline: none !important;
          border: none !important;
          box-shadow: none !important;
        }

        @media (max-width: 860px) {
          .team-login-card {
            right: 50% !important;
            transform: translate(50%, -50%) !important;
            max-width: calc(100% - 32px) !important;
          }
        }
      `}</style>
    </div>
  );
};


