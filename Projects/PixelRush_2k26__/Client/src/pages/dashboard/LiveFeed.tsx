import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import type { TeamData } from '../../services/api';
import { TIMELINE_NODES } from '../../data/timelineData';

export const LiveFeed: React.FC = () => {
  const { team, isLeader, refreshSession } = useAuth();

  const [activeSos, setActiveSos] = useState<TeamData['activeSos']>(team?.activeSos || { status: 'NONE' });
  const [mentor, setMentor] = useState(team?.assignedMentor || { name: 'Prof. Devang Patel', track: 'UI Architecture' });
  const [submittingSos, setSubmittingSos] = useState<boolean>(false);
  const [resolvingSos, setResolvingSos] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Poll mentor SOS status every 8 seconds
  const fetchStatus = useCallback(async () => {
    try {
      const data = await api.getMentorStatus();
      if (data.activeSos) setActiveSos(data.activeSos);
      if (data.mentor) setMentor(data.mentor);
    } catch (e) {
      // Background poll silent
    }
  }, []);

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 8000);
    return () => clearInterval(interval);
  }, [fetchStatus]);

  const handleRequestHelp = async () => {
    setSubmittingSos(true);
    setFeedback(null);
    try {
      const res = await api.requestMentorHelp();
      setActiveSos(res.activeSos);
      setFeedback(`Help request dispatched to ${mentor.name}. Stand by at your workstation.`);
      await refreshSession();
    } catch (err: any) {
      setFeedback(err.message || 'Failed to dispatch help request.');
    } finally {
      setSubmittingSos(false);
    }
  };

  const handleLeaderResolve = async () => {
    if (!isLeader) return;
    setResolvingSos(true);
    try {
      const res = await api.resolveMentorHelp();
      setActiveSos(res.activeSos);
      setFeedback('Help request marked as resolved by Team Leader.');
      await refreshSession();
    } catch (err: any) {
      alert(err.message || 'Failed to resolve help request.');
    } finally {
      setResolvingSos(false);
    }
  };

  const isPending = activeSos?.status === 'PENDING';
  const isOnTheWay = activeSos?.status === 'ON_THE_WAY';
  const isHelpActive = isPending || isOnTheWay;

  // Determine "Next Up" milestone index based on current time
  const now = new Date().getTime();
  let nextUpIndex = 0;
  for (let i = 0; i < TIMELINE_NODES.length; i++) {
    const nodeTime = TIMELINE_NODES[i].isoTime ? new Date(TIMELINE_NODES[i].isoTime!).getTime() : 0;
    if (nodeTime > now) {
      nextUpIndex = i;
      break;
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '48px', maxWidth: '1000px', margin: '0 auto', paddingBottom: '60px' }}>
      {/* Header */}
      <div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--accent-amber-dark)', letterSpacing: '0.08em', marginBottom: '6px' }}>
          COMMUNICATIONS // LIVE TELEMETRY
        </div>
        <h1 style={{ fontFamily: 'var(--font-mono)', fontSize: 'clamp(26px, 3.8vw, 36px)', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>
          Live Feed & Mentor Help
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '6px' }}>
          Request on-site assistance from your assigned track mentor and track the event schedule.
        </p>
      </div>

      {/* 01 / MENTOR SUPPORT — Unboxed Ledger Block */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
          <div className="spec-section-header" style={{ borderBottom: 'none', paddingBottom: 0 }}>
            01 / ON-SITE MENTOR SUPPORT
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px' }}>
            <span style={{ color: 'var(--text-muted)' }}>STATUS: </span>
            <strong
              style={{
                color: isPending
                  ? 'var(--accent-amber-dark)'
                  : isOnTheWay
                  ? 'var(--accent-cyan)'
                  : 'var(--text-muted)',
              }}
            >
              {isPending
                ? 'PENDING (MENTOR ALERTED)'
                : isOnTheWay
                ? 'MENTOR EN ROUTE'
                : 'IDLE (READY)'}
            </strong>
          </div>
        </div>

        <div
          style={{
            padding: '24px 0',
            borderBottom: '1px solid var(--border)',
            display: 'grid',
            gridTemplateColumns: '1.5fr 1fr',
            gap: '32px',
            alignItems: 'start',
          }}
          className="mentor-sos-grid"
        >
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.06em' }}>
              ASSIGNED MENTOR
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px' }}>
              {mentor.name}
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--accent-cyan)', marginTop: '2px' }}>
              Track: {mentor.track}
            </div>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6, marginTop: '12px' }}>
              If you have design questions or need feedback on your Figma work, click the button to alert {mentor.name}. The mentor will see your team name and workstation.
            </p>

            {activeSos?.requestedAt && isHelpActive && (
              <div style={{ marginTop: '12px', fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)' }}>
                Requested by: <strong>{activeSos.requestedByName}</strong> at {new Date(activeSos.requestedAt).toLocaleTimeString()}
              </div>
            )}

            {feedback && (
              <div style={{ marginTop: '14px', borderLeft: '2px solid var(--accent-amber)', padding: '6px 10px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-primary)' }}>
                {feedback}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <button
              type="button"
              onClick={handleRequestHelp}
              disabled={submittingSos || isHelpActive}
              style={{
                padding: '12px 20px',
                background: isHelpActive ? 'transparent' : 'var(--panel-dark)',
                color: isHelpActive ? 'var(--text-muted)' : '#FFFFFF',
                border: isHelpActive ? '1px solid var(--border-strong)' : 'none',
                fontFamily: 'var(--font-mono)',
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '0.04em',
                cursor: isHelpActive ? 'not-allowed' : 'pointer',
                textAlign: 'center',
              }}
            >
              {isHelpActive ? 'Mentor Called (Stand By)' : 'Call Mentor to Table →'}
            </button>

            {isHelpActive && isLeader && (
              <button
                type="button"
                onClick={handleLeaderResolve}
                disabled={resolvingSos}
                style={{
                  padding: '10px 18px',
                  background: 'none',
                  border: '1px solid var(--border-strong)',
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textAlign: 'center',
                }}
              >
                {resolvingSos ? 'Resolving...' : 'Mark Resolved (Leader Only)'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 02 / EVENT TIMETABLE — Vertical Ledger */}
      <div>
        <div className="spec-section-header">
          02 / EVENT TIMETABLE
        </div>

        <div style={{ borderTop: '1px solid var(--border)' }}>
          {TIMELINE_NODES.map((item, index) => {
            const isNextUp = index === nextUpIndex;

            return (
              <div
                key={index}
                style={{
                  padding: '20px 0',
                  borderBottom: '1px solid var(--border)',
                  display: 'grid',
                  gridTemplateColumns: '160px 1fr 140px',
                  gap: '24px',
                  alignItems: 'baseline',
                }}
                className="timetable-ledger-row"
              >
                {/* Date / Time */}
                <div>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '12px',
                      fontWeight: 700,
                      color: isNextUp ? 'var(--accent-amber-dark)' : 'var(--text-primary)',
                    }}
                  >
                    {item.date}
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {item.time}
                  </div>
                </div>

                {/* Title & Description */}
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {item.title}
                    </span>
                    {item.tag && (
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '10px',
                          color: 'var(--accent-amber-dark)',
                        }}
                      >
                        [{item.tag}]
                      </span>
                    )}
                  </div>
                  {item.description && (
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: 1.5 }}>
                      {item.description}
                    </div>
                  )}
                </div>

                {/* Status Indicator */}
                <div style={{ textAlign: 'right' }}>
                  {isNextUp ? (
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '11px',
                        fontWeight: 700,
                        color: 'var(--accent-amber-dark)',
                        letterSpacing: '0.04em',
                      }}
                    >
                      // NEXT UP
                    </span>
                  ) : (
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)' }}>
                      0{index + 1}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .mentor-sos-grid {
            grid-template-columns: 1fr !important;
            gap: 20px !important;
          }
          .timetable-ledger-row {
            grid-template-columns: 1fr !important;
            gap: 8px !important;
          }
          .timetable-ledger-row > div:last-child {
            text-align: left !important;
          }
        }
      `}</style>
    </div>
  );
};
