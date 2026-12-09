import React from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useMinecraft } from '../context/MinecraftContext';
import { DashboardNavbar } from '../components/dashboard/DashboardNavbar';
import { MinecraftHUD } from '../components/minecraft/MinecraftHUD';

export const DashboardLayout: React.FC = () => {
  const { isAuthenticated, isLoading, disqualifiedInfo, team, logout } = useAuth();
  const { isMinecraftMode } = useMinecraft();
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
            background: 'var(--accent-amber)',
            display: 'inline-block',
            animation: 'pulse-dot 1s infinite alternate',
          }}
        />
        <span>VERIFYING PARTICIPANT SESSION...</span>
      </div>
    );
  }

  // Full-Screen Emergency SOS Overlay when Disqualified
  const isDisqualified = !!disqualifiedInfo || team?.status === 'disqualified';
  if (isDisqualified) {
    const reasonText =
      disqualifiedInfo?.reason ||
      (team as unknown as { disqualifiedReason?: string })?.disqualifiedReason ||
      'Administrative disciplinary revocation by Hackathon Committee';
    const targetTeamName = disqualifiedInfo?.teamName || team?.teamName || 'Your Team';
    const targetTeamId = disqualifiedInfo?.teamId || team?.teamId || '';
    const targetDesk = disqualifiedInfo?.deskNumber || team?.deskNumber || 'Unassigned';

    return (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          background: 'radial-gradient(circle at center, #991B1B 0%, #450A0A 100%)',
          color: '#FFFFFF',
          zIndex: 999999,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          textAlign: 'center',
          fontFamily: 'var(--font-sans)',
          boxSizing: 'border-box',
          overflowY: 'auto',
        }}
      >
        <div
          style={{
            maxWidth: '680px',
            width: '100%',
            background: 'rgba(0, 0, 0, 0.45)',
            border: '2px solid #EF4444',
            borderRadius: '24px',
            padding: '48px 36px',
            boxShadow: '0 0 50px rgba(239, 68, 68, 0.4)',
            backdropFilter: 'blur(12px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '20px',
          }}
        >
          {/* Pulsing Strobe Beacon */}
          <div
            style={{
              fontSize: '64px',
              animation: 'bounce 1s infinite',
              filter: 'drop-shadow(0 0 16px #EF4444)',
            }}
          >
            🚨
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '0.15em',
                color: '#FCA5A5',
                background: 'rgba(239, 68, 68, 0.25)',
                padding: '4px 12px',
                borderRadius: '999px',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                alignSelf: 'center',
              }}
            >
              CRITICAL SANCTION PROTOCOL
            </span>
            <h1
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '38px',
                fontWeight: 900,
                color: '#FFFFFF',
                margin: '8px 0 0 0',
                letterSpacing: '-0.02em',
                lineHeight: 1.1,
                textTransform: 'uppercase',
              }}
            >
              You Are Disqualified
            </h1>
          </div>

          {/* Reason Card */}
          <div
            style={{
              width: '100%',
              background: 'rgba(127, 29, 29, 0.5)',
              border: '1px solid #F87171',
              borderRadius: '16px',
              padding: '20px 24px',
              textAlign: 'left',
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                fontWeight: 700,
                color: '#FCA5A5',
                letterSpacing: '0.08em',
                marginBottom: '6px',
              }}
            >
              MANDATORY COMMITTEE REASON
            </div>
            <div style={{ fontSize: '15px', fontWeight: 600, color: '#FEF2F2', lineHeight: 1.5 }}>
              "{reasonText}"
            </div>
          </div>

          {/* Team Credentials Details */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '16px',
              fontSize: '13px',
              fontFamily: 'var(--font-mono)',
              color: '#FCA5A5',
            }}
          >
            <span>Team: <strong style={{ color: '#FFFFFF' }}>{targetTeamName}</strong></span>
            {targetTeamId && <span>ID: <strong style={{ color: '#FFFFFF' }}>{targetTeamId}</strong></span>}
            <span>Desk: <strong style={{ color: '#FFFFFF' }}>{targetDesk}</strong></span>
          </div>

          {/* Operational Directive */}
          <p
            style={{
              fontSize: '13.5px',
              color: '#E5E7EB',
              lineHeight: 1.6,
              margin: '6px 0 0 0',
              maxWidth: '560px',
            }}
          >
            All checkpoint evaluation scoring, git commits inspection, deliverable submissions, and leaderboard placement have been suspended immediately. Please report in person to the <strong>Hackathon Command Operations Desk</strong> for resolution.
          </p>

          <button
            onClick={() => logout()}
            style={{
              marginTop: '12px',
              padding: '10px 24px',
              borderRadius: '10px',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              background: 'rgba(255, 255, 255, 0.1)',
              color: '#FFFFFF',
              fontFamily: 'var(--font-mono)',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
            }}
          >
            Exit Portal Session
          </button>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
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
      <DashboardNavbar />
      <main
        style={{
          flex: 1,
          paddingTop: '88px',
          paddingBottom: '80px',
        }}
      >
        <div className="container">
          {isMinecraftMode && (
            <div style={{ marginBottom: '28px', width: '100%' }}>
              <MinecraftHUD />
            </div>
          )}
          <Outlet />
        </div>
      </main>
    </div>
  );
};
