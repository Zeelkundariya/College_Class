import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import type { ProblemStatementItem } from '../../services/api';

export const Home: React.FC = () => {
  const { member, team, isLeader, refreshSession } = useAuth();

  const [problemStatement, setProblemStatement] = useState<ProblemStatementItem | null>(null);
  const [loadingStatement, setLoadingStatement] = useState<boolean>(true);

  // Passcode modal states
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);
  const [showNewPasscodeModal, setShowNewPasscodeModal] = useState<boolean>(false);
  const [newPasscode, setNewPasscode] = useState<string>('');
  const [isRegenerating, setIsRegenerating] = useState<boolean>(false);
  const [copiedPasscode, setCopiedPasscode] = useState<boolean>(false);
  const [copiedTeamId, setCopiedTeamId] = useState<boolean>(false);

  React.useEffect(() => {
    const fetchStatement = async () => {
      try {
        const data = await api.getProblemStatements();
        if (data.selectedId) {
          const matched = data.statements.find(s => s.problemId === data.selectedId);
          setProblemStatement(matched || null);
        }
      } catch (err) {
        console.error('Error fetching statement:', err);
      } finally {
        setLoadingStatement(false);
      }
    };
    fetchStatement();
  }, [team?.problemStatementId]);

  const handleRegenerateClick = () => {
    setShowConfirmModal(true);
  };

  const handleConfirmRegenerate = async () => {
    setIsRegenerating(true);
    try {
      const res = await api.regeneratePasscode();
      setNewPasscode(res.newPasscode);
      setShowConfirmModal(false);
      setShowNewPasscodeModal(true);
      await refreshSession();
    } catch (err: any) {
      alert(err.message || 'Failed to regenerate passcode.');
    } finally {
      setIsRegenerating(false);
    }
  };

  const copyToClipboard = (text: string, type: 'passcode' | 'teamId') => {
    navigator.clipboard.writeText(text);
    if (type === 'passcode') {
      setCopiedPasscode(true);
      setTimeout(() => setCopiedPasscode(false), 2000);
    } else {
      setCopiedTeamId(true);
      setTimeout(() => setCopiedTeamId(false), 2000);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '48px', maxWidth: '1000px', margin: '0 auto', paddingBottom: '60px' }}>
      {/* 1. Header Greeting & Telemetry */}
      <div>
        <div
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            color: 'var(--accent-amber-dark)',
            letterSpacing: '0.08em',
            marginBottom: '6px',
          }}
        >
          TEAM WORKSPACE // ACTIVE SESSION
        </div>
        <h1
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 'clamp(26px, 3.8vw, 36px)',
            fontWeight: 700,
            color: 'var(--text-primary)',
            letterSpacing: '-0.03em',
          }}
        >
          Welcome, {member?.name}
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '6px' }}>
          Logged in as {isLeader ? 'Team Leader' : 'Team Member'} for{' '}
          <strong style={{ color: 'var(--text-primary)' }}>{team?.teamName}</strong>.
        </p>
      </div>

      {/* 01 / TEAM PROFILE — Unboxed Ledger Rows */}
      <div>
        <div className="spec-section-header">
          01 / TEAM PROFILE
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '32px',
            padding: '16px 0 24px',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.06em' }}>
              REGISTERED TEAM NAME
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '6px' }}>
              {team?.teamName}
            </div>
          </div>

          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.06em' }}>
              TEAM IDENTIFIER
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '6px' }}>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '20px',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  color: 'var(--accent-amber-dark)',
                }}
              >
                {team?.teamId}
              </span>
              <button
                type="button"
                onClick={() => copyToClipboard(team?.teamId || '', 'teamId')}
                style={{
                  background: 'none',
                  border: '1px solid var(--border-strong)',
                  padding: '3px 8px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '10px',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                }}
              >
                {copiedTeamId ? 'COPIED' : 'COPY'}
              </button>
            </div>
          </div>

          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.06em' }}>
              ASSIGNED MENTOR
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', marginTop: '6px' }}>
              {team?.assignedMentor?.name || 'Assigned at event opening'}
            </div>
            {team?.assignedMentor?.track && (
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginTop: '2px' }}>
                Track: {team.assignedMentor.track}
              </div>
            )}
          </div>

          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.06em' }}>
              UNIVERSITY / INSTITUTION
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px', flexWrap: 'wrap' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
                {team?.university === 'Swarnim' ? 'Swarnim University' : 'Swaminarayan University'}
              </span>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: '4px',
                  background: team?.university === 'Swarnim' ? '#EFF6FF' : '#FEF3C7',
                  color: team?.university === 'Swarnim' ? '#1D4ED8' : '#B45309',
                  border: `1px solid ${team?.university === 'Swarnim' ? '#BFDBFE' : '#FDE68A'}`,
                }}
              >
                {team?.university === 'Swarnim' ? 'Swarnim' : 'SU'}
              </span>
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginTop: '2px' }}>
              Campus: {team?.university === 'Swarnim' ? 'Swarnim University' : 'Swaminarayan University'}
            </div>
          </div>
        </div>
      </div>

      {/* 02 / PROBLEM STATEMENT — Unboxed Architectural Block */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
          <div className="spec-section-header" style={{ borderBottom: 'none', paddingBottom: 0 }}>
            02 / PROBLEM STATEMENT
          </div>
          <div>
            {team?.problemStatementLocked ? (
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  fontWeight: 700,
                  color: 'var(--accent-amber-dark)',
                  letterSpacing: '0.06em',
                }}
              >
                // SELECTION LOCKED
              </span>
            ) : (
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  color: 'var(--text-muted)',
                  letterSpacing: '0.06em',
                }}
              >
                // PENDING SELECTION
              </span>
            )}
          </div>
        </div>

        <div style={{ padding: '20px 0', borderBottom: '1px solid var(--border)' }}>
          {loadingStatement ? (
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--text-muted)' }}>
              Loading statement status...
            </div>
          ) : team?.problemStatementLocked && problemStatement ? (
            <div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', marginBottom: '8px' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', fontWeight: 700, color: 'var(--accent-cyan)' }}>
                  [{problemStatement.problemId}]
                </span>
                <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {problemStatement.title}
                </h3>
              </div>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.65, maxWidth: '800px', marginBottom: '16px' }}>
                {problemStatement.description}
              </p>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {problemStatement.tags.map((tag) => (
                  <span
                    key={tag}
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '11px',
                      color: 'var(--text-muted)',
                    }}
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '16px' }}>
                Your team has not chosen an official problem statement yet.
              </p>
              {isLeader ? (
                <Link
                  to="/dashboard/problem-statements"
                  style={{
                    display: 'inline-block',
                    padding: '10px 20px',
                    background: 'var(--panel-dark)',
                    color: '#FFFFFF',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '12px',
                    fontWeight: 700,
                    letterSpacing: '0.04em',
                    textDecoration: 'none',
                  }}
                >
                  SELECT PROBLEM STATEMENT (LEADER ONLY) →
                </Link>
              ) : (
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-muted)' }}>
                  Only your designated Team Leader ({team?.members?.find(m => m.role === 'LEADER')?.name}) can select and lock a problem statement for the team.
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 03 / QUICK DIRECTORY — Unboxed 3-Column Ledger */}
      <div>
        <div className="spec-section-header">
          03 / QUICK DIRECTORY
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '32px',
            padding: '20px 0',
            borderBottom: '1px solid var(--border)',
          }}
        >
          {/* Item 1: Submission */}
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.06em', marginBottom: '6px' }}>
              GATE 02 // SUBMISSION
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Figma & Code Submission
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '6px', lineHeight: 1.6 }}>
              {team?.submission?.isLocked
                ? 'Submission permanently locked. Official receipt available.'
                : team?.submission?.figmaUrl
                ? 'Draft saved. Ready for final review and locking.'
                : 'Figma prototype and design token links required.'}
            </p>
            <div style={{ marginTop: '12px' }}>
              <Link
                to="/dashboard/submission"
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  color: 'var(--accent-amber-dark)',
                  fontWeight: 600,
                  textDecoration: 'none',
                }}
              >
                {team?.submission?.isLocked ? 'View Locked Receipt →' : 'Open Submission Form →'}
              </Link>
            </div>
          </div>

          {/* Item 2: Rules */}
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.06em', marginBottom: '6px' }}>
              GUIDELINES // RULES
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Competition Rules
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '6px', lineHeight: 1.6 }}>
              Mandatory attendance, Figma-only rule for Rounds 1 & 2, zero UI template kits.
            </p>
            <div style={{ marginTop: '12px' }}>
              <Link
                to="/dashboard/rules"
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  color: 'var(--accent-amber-dark)',
                  fontWeight: 600,
                  textDecoration: 'none',
                }}
              >
                View Rules Ledger →
              </Link>
            </div>
          </div>

          {/* Item 3: Live Feed */}
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.06em', marginBottom: '6px' }}>
              COMMUNICATION // HELP
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Live Feed & Mentor SOS
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '6px', lineHeight: 1.6 }}>
              {team?.activeSos?.status === 'PENDING'
                ? 'Active Help Request: Mentor alerted.'
                : team?.activeSos?.status === 'ON_THE_WAY'
                ? 'Mentor is en route to your table.'
                : 'Real-time timeline announcements and mentor assistance desk.'}
            </p>
            <div style={{ marginTop: '12px' }}>
              <Link
                to="/dashboard/live-feed"
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  color: 'var(--accent-amber-dark)',
                  fontWeight: 600,
                  textDecoration: 'none',
                }}
              >
                Open Live Feed & Timetable →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 04 / ROSTER & SETTINGS — Unboxed Ledger Table */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '8px', flexWrap: 'wrap', gap: '12px' }}>
          <div className="spec-section-header" style={{ borderBottom: 'none', paddingBottom: 0 }}>
            04 / ROSTER & ACCESS CONTROL
          </div>
          {isLeader && (
            <button
              type="button"
              onClick={handleRegenerateClick}
              style={{
                background: 'none',
                border: '1px solid var(--border-strong)',
                padding: '6px 14px',
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                fontWeight: 600,
                color: 'var(--accent-amber-dark)',
                cursor: 'pointer',
              }}
            >
              Regenerate Passcode (Leader Only)
            </button>
          )}
        </div>

        <div style={{ overflowX: 'auto', padding: '12px 0 0' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontFamily: 'var(--font-mono)',
              fontSize: '13px',
              textAlign: 'left',
            }}
          >
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '12px 0', color: 'var(--text-muted)', fontWeight: 600, fontSize: '11px' }}>ROLE</th>
                <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontWeight: 600, fontSize: '11px' }}>MEMBER NAME</th>
                <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontWeight: 600, fontSize: '11px' }}>STUDENT EMAIL</th>
                <th style={{ padding: '12px 0', color: 'var(--text-muted)', fontWeight: 600, fontSize: '11px' }}>GITHUB HANDLE</th>
              </tr>
            </thead>
            <tbody>
              {team?.members?.map((m) => (
                <tr
                  key={m.email}
                  style={{
                    borderBottom: '1px solid var(--border)',
                  }}
                >
                  <td style={{ padding: '14px 0' }}>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        color: m.role === 'LEADER' ? 'var(--accent-amber-dark)' : 'var(--text-muted)',
                      }}
                    >
                      {m.role === 'LEADER' ? 'LEADER' : 'MEMBER'}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {m.name}
                  </td>
                  <td style={{ padding: '14px 16px', color: 'var(--text-secondary)' }}>
                    {m.email}
                  </td>
                  <td style={{ padding: '14px 0', color: 'var(--accent-cyan)' }}>
                    {m.github}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* OVERLAY MODAL 1: Confirm Passcode Regeneration */}
      {showConfirmModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(18, 18, 21, 0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 200,
            padding: '16px',
          }}
        >
          <div
            style={{
              background: '#FAF8F5',
              border: '1px solid var(--border-strong)',
              maxWidth: '480px',
              width: '100%',
              padding: '28px',
            }}
          >
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--accent-amber-dark)', fontWeight: 700, marginBottom: '8px' }}>
              SECURITY // PASSWORD RESET
            </div>
            <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '12px' }}>
              Regenerate Team Passcode?
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '24px' }}>
              This will immediately change your team's password. All 4 members will need the new password to log in again. Currently open sessions will remain active until logout.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                disabled={isRegenerating}
                style={{
                  background: 'none',
                  border: '1px solid var(--border-strong)',
                  padding: '8px 16px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRegenerate}
                disabled={isRegenerating}
                style={{
                  background: 'var(--accent-amber-dark)',
                  border: 'none',
                  padding: '8px 18px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#FFFFFF',
                  cursor: isRegenerating ? 'not-allowed' : 'pointer',
                }}
              >
                {isRegenerating ? 'Generating...' : 'Confirm Reset'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* OVERLAY MODAL 2: One-Time Passcode Reveal */}
      {showNewPasscodeModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(18, 18, 21, 0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 200,
            padding: '16px',
          }}
        >
          <div
            style={{
              background: '#FAF8F5',
              border: '1px solid var(--border-strong)',
              maxWidth: '500px',
              width: '100%',
              padding: '28px',
            }}
          >
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--accent-amber-dark)', fontWeight: 700, marginBottom: '8px' }}>
              ONE-TIME PASSWORD DISPLAY
            </div>
            <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
              New Team Passcode Generated
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '20px' }}>
              Copy and share this code with your team now. It will not be shown again once you close this window.
            </p>

            <div
              style={{
                border: '1px solid var(--border)',
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '24px',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '22px',
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  color: 'var(--accent-amber-dark)',
                }}
              >
                {newPasscode}
              </span>
              <button
                type="button"
                onClick={() => copyToClipboard(newPasscode, 'passcode')}
                style={{
                  background: 'var(--panel-dark)',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '8px 14px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {copiedPasscode ? 'COPIED' : 'COPY'}
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => {
                  setShowNewPasscodeModal(false);
                  setNewPasscode('');
                }}
                style={{
                  background: 'var(--panel-dark)',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '10px 20px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                I have saved this code
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
