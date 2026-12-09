import React from 'react';
import { Link } from 'react-router-dom';
import { TeamRegister } from '../components/TeamRegister';
import { useCountdownStatus } from '../components/Countdown';

export const RegisterPage: React.FC = () => {
  const { isLive } = useCountdownStatus();

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg)',
        paddingTop: '32px',
      }}
    >
      {/* Minimal top bar */}
      <div className="container">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '32px',
            paddingBottom: '16px',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <Link
            to="/"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '13px',
              color: 'var(--text-secondary)',
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'color 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--accent-amber-dark)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}
          >
            ← Back to PixelRush
          </Link>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              color: 'var(--text-muted)',
              letterSpacing: '0.06em',
            }}
          >
            PIXELRUSH // ROSTER FORMATION
          </span>
        </div>
      </div>

      {/* Registration form or locked state */}
      {!isLive ? (
        <div className="container" style={{ paddingBottom: '80px' }}>
          <div
            style={{
              maxWidth: '680px',
              margin: '0 auto',
              textAlign: 'center',
              padding: '60px 28px',
              background: 'var(--panel-bg)',
              border: '1px solid var(--border)',
            }}
          >
            {/* Lock icon */}
            <div
              style={{
                width: '72px',
                height: '72px',
                margin: '0 auto 24px',
                borderRadius: '50%',
                background: 'var(--panel-alt)',
                border: '2px solid var(--border-strong)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '32px',
              }}
            >
              🔒
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 'clamp(20px, 3vw, 28px)',
                fontWeight: 700,
                color: 'var(--text-primary)',
                marginBottom: '12px',
              }}
            >
              Registration Locked
            </h2>
            <p
              style={{
                fontSize: '15px',
                color: 'var(--text-secondary)',
                lineHeight: 1.6,
                maxWidth: '480px',
                margin: '0 auto 20px',
              }}
            >
              Team registration will unlock when the hackathon countdown reaches zero.
              Check back on <strong>05 October 2026, 10:00 AM IST</strong>.
            </p>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                color: 'var(--accent-amber-dark)',
                background: 'var(--warning-bg)',
                border: '1px solid var(--accent-amber)',
                padding: '6px 14px',
              }}
            >
              <span style={{ width: '6px', height: '6px', background: 'var(--accent-amber)' }} />
              AWAITING COUNTDOWN EXPIRY
            </div>
          </div>
        </div>
      ) : (
        <TeamRegister />
      )}
    </div>
  );
};
