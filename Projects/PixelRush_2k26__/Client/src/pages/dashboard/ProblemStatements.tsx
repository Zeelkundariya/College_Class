import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import type { Socket } from 'socket.io-client';
import { useAuth } from '../../context/AuthContext';
import { api, getSocketUrl } from '../../services/api';
import type { ProblemStatementItem } from '../../services/api';

export const ProblemStatements: React.FC = () => {
  const { isLeader, team, refreshSession } = useAuth();

  const [statements, setStatements] = useState<ProblemStatementItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [isReleased, setIsReleased] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);
  const [pendingSelection, setPendingSelection] = useState<ProblemStatementItem | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await api.getProblemStatements();
      setStatements(data.statements || []);
      setSelectedId(data.selectedId || null);
      setIsLocked(Boolean(data.isLocked));
      setIsReleased(data.isReleased !== false);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to load problem statements.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    const socketUrl = getSocketUrl();
    let socket: Socket | null = null;
    try {
      socket = io(socketUrl, { transports: ['polling', 'websocket'], upgrade: true });
      socket.on('phases:updated', (phases: { problemStatementsReleased?: boolean }) => {
        if (phases && phases.problemStatementsReleased !== undefined) {
          setIsReleased(Boolean(phases.problemStatementsReleased));
          loadData();
        }
      });
    } catch {
      // Socket fallback
    }

    return () => {
      socket?.disconnect();
    };
  }, []);

  const handleSelectClick = (statement: ProblemStatementItem) => {
    if (!isLeader || isLocked) return;
    setPendingSelection(statement);
  };

  const handleConfirmSelection = async () => {
    if (!pendingSelection) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await api.selectProblemStatement(pendingSelection.problemId);
      setSelectedId(res.selectedId);
      setIsLocked(true);
      setPendingSelection(null);
      await refreshSession();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to lock problem statement.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '40px 0', textAlign: 'center', fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--text-muted)' }}>
        Loading problem statements...
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', maxWidth: '1000px', margin: '0 auto', paddingBottom: '60px' }}>
      {/* Header */}
      <div>
        <div style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--accent-amber-dark)', letterSpacing: '0.05em', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>
          Track Selection // Official Specifications
        </div>
        <h1 style={{ fontFamily: 'var(--font-sans)', fontSize: 'clamp(26px, 3.8vw, 36px)', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
          Problem Statements
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '6px', fontFamily: 'var(--font-sans)' }}>
          Review the problem tracks below. Selection is final and permanently locked to your team upon confirmation.
        </p>
      </div>

      {/* Error Notice */}
      {errorMsg && (
        <div
          style={{
            borderLeft: '3px solid #991B1B',
            padding: '10px 14px',
            color: '#991B1B',
            background: 'rgba(153, 27, 27, 0.06)',
            borderRadius: '6px',
            fontFamily: 'var(--font-sans)',
            fontSize: '13px',
          }}
        >
          {errorMsg}
        </div>
      )}

      {/* Status Banner - Box Card Style */}
      {isLocked ? (
        <div
          style={{
            border: '1px solid #FDE68A',
            background: '#FFFBEB',
            borderRadius: '12px',
            padding: '18px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          }}
        >
          <div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', fontWeight: 700, color: 'var(--accent-amber-dark)', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              Selection Status // Locked
            </div>
            <div style={{ fontSize: '13.5px', color: 'var(--text-secondary)', marginTop: '2px', fontFamily: 'var(--font-sans)' }}>
              Your team is committed to Track {selectedId}. This choice is immutable.
            </div>
          </div>
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: '12.5px', fontWeight: 700, color: 'var(--accent-amber-dark)', background: '#FFFFFF', padding: '6px 14px', borderRadius: '8px', border: '1px solid #FDE68A' }}>
            Locked Track: {selectedId}
          </div>
        </div>
      ) : !isLeader ? (
        <div
          style={{
            border: '1px solid var(--border)',
            background: '#FAF8F5',
            borderRadius: '10px',
            padding: '14px 18px',
            fontFamily: 'var(--font-sans)',
            fontSize: '13px',
            color: 'var(--text-secondary)',
          }}
        >
          Note: Only your Team Leader ({team?.members?.find(m => m.role === 'LEADER')?.name}) can confirm and lock a problem statement for the team.
        </div>
      ) : null}

      {/* Problem Statements List or Locked Banner */}
      {!isReleased || statements.length === 0 ? (
        <div
          style={{
            border: '1px solid var(--border)',
            background: 'var(--panel-bg, #18181B)',
            padding: '48px 24px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '12px',
            borderRadius: '16px',
          }}
        >
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: '#D97706', letterSpacing: '0.06em', fontWeight: 700, textTransform: 'uppercase' }}>
            [Gate Active] Official Release Pending
          </div>
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>
            Problem Statements Are Currently Locked
          </div>
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)', maxWidth: '540px', lineHeight: 1.6, fontFamily: 'var(--font-sans)' }}>
            Problem statement specifications and track selection are currently locked by Hackathon Administration. They will unlock automatically across all screens when officially released.
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {statements.map((statement, idx) => {
            const isThisSelected = selectedId === statement.problemId;
            const isOtherMuted = isLocked && !isThisSelected;

            return (
              <div
                key={statement.problemId}
                style={{
                  padding: '28px',
                  background: '#FFFFFF',
                  border: isThisSelected ? '2px solid var(--accent-amber-dark)' : '1px solid var(--border)',
                  borderRadius: '16px',
                  boxShadow: isThisSelected ? '0 4px 16px rgba(217, 119, 6, 0.08)' : '0 2px 6px rgba(0, 0, 0, 0.02)',
                  opacity: isOtherMuted ? 0.5 : 1,
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                }}
              >
                {/* Header row */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span
                      style={{
                        fontFamily: 'var(--font-sans)',
                        fontSize: '12px',
                        fontWeight: 600,
                        color: 'var(--text-muted)',
                      }}
                    >
                      #{String(idx + 1).padStart(2, '0')}
                    </span>
                    <span
                      style={{
                        fontFamily: 'var(--font-sans)',
                        fontSize: '12px',
                        fontWeight: 700,
                        color: isThisSelected ? 'var(--accent-amber-dark)' : 'var(--accent-cyan)',
                        background: isThisSelected ? 'rgba(217, 119, 6, 0.08)' : 'rgba(2, 132, 199, 0.08)',
                        border: isThisSelected ? '1px solid rgba(217, 119, 6, 0.25)' : '1px solid rgba(2, 132, 199, 0.25)',
                        padding: '3px 10px',
                        borderRadius: '6px',
                      }}
                    >
                      {statement.problemId}
                    </span>
                    <span
                      style={{
                        fontFamily: 'var(--font-sans)',
                        fontSize: '11.5px',
                        fontWeight: 600,
                        color: 'var(--accent-amber-dark)',
                        background: 'rgba(217, 119, 6, 0.08)',
                        border: '1px solid rgba(217, 119, 6, 0.25)',
                        padding: '3px 10px',
                        borderRadius: '6px',
                      }}
                    >
                      {statement.track}
                    </span>
                  </div>

                  {isThisSelected ? (
                    <span
                      style={{
                        fontFamily: 'var(--font-sans)',
                        fontSize: '12px',
                        fontWeight: 700,
                        color: 'var(--accent-amber-dark)',
                        background: 'rgba(217, 119, 6, 0.1)',
                        border: '1px solid var(--accent-amber-dark)',
                        padding: '4px 12px',
                        borderRadius: '6px',
                      }}
                    >
                      ✓ ASSIGNED TO YOUR TEAM
                    </span>
                  ) : !isLocked && isLeader ? (
                    <button
                      type="button"
                      onClick={() => handleSelectClick(statement)}
                      style={{
                        background: 'var(--panel-dark)',
                        color: '#FFFFFF',
                        border: 'none',
                        padding: '9px 18px',
                        borderRadius: '8px',
                        fontFamily: 'var(--font-sans)',
                        fontSize: '12.5px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                        transition: 'opacity 0.15s ease',
                      }}
                    >
                      Select Statement →
                    </button>
                  ) : !isLocked ? (
                    <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11.5px', color: 'var(--text-muted)' }}>
                      Leader selection pending
                    </span>
                  ) : null}
                </div>

                {/* Title */}
                <h2 style={{ fontFamily: 'var(--font-sans)', fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                  {statement.title}
                </h2>

                {/* Description */}
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0, fontFamily: 'var(--font-sans)' }}>
                  {statement.description}
                </p>

                {/* Technical Specifications Box */}
                {statement.specs && statement.specs.length > 0 && (
                  <div
                    style={{
                      background: '#FAF8F5',
                      border: '1px solid var(--border)',
                      borderRadius: '10px',
                      padding: '16px',
                    }}
                  >
                    <div style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.04em', marginBottom: '8px', textTransform: 'uppercase' }}>
                      Core Requirements:
                    </div>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {statement.specs.map((spec, i) => (
                        <li key={i} style={{ fontSize: '13px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'baseline', gap: '8px', fontFamily: 'var(--font-sans)' }}>
                          <span style={{ color: 'var(--accent-amber-dark)', fontSize: '14px', fontWeight: 700 }}>•</span>
                          <span>{spec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Deliverables Box */}
                {statement.deliverables && statement.deliverables.length > 0 && (
                  <div
                    style={{
                      background: '#FAF8F5',
                      border: '1px solid var(--border)',
                      borderRadius: '10px',
                      padding: '16px',
                    }}
                  >
                    <div style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.04em', marginBottom: '8px', textTransform: 'uppercase' }}>
                      Required Deliverables:
                    </div>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {statement.deliverables.map((deliv, i) => (
                        <li key={i} style={{ fontSize: '13px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'baseline', gap: '8px', fontFamily: 'var(--font-sans)' }}>
                          <span style={{ color: 'var(--accent-cyan)', fontSize: '14px', fontWeight: 700 }}>•</span>
                          <span>{deliv}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Tags */}
                {statement.tags && statement.tags.length > 0 && (
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {statement.tags.map((tag) => (
                      <span
                        key={tag}
                        style={{
                          fontFamily: 'var(--font-sans)',
                          fontSize: '11px',
                          color: 'var(--text-muted)',
                          background: '#FAF8F5',
                          border: '1px solid var(--border)',
                          padding: '2px 8px',
                          borderRadius: '6px',
                        }}
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* CONFIRMATION OVERLAY MODAL */}
      {pendingSelection && (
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
              background: '#FFFFFF',
              border: '1px solid var(--border)',
              borderRadius: '16px',
              maxWidth: '520px',
              width: '100%',
              padding: '28px',
              boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
            }}
          >
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--accent-amber-dark)', fontWeight: 700, marginBottom: '8px', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              Selection Confirmation // Permanent Lock
            </div>
            <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '12px' }}>
              Lock in {pendingSelection.problemId}?
            </h3>
            <div style={{ background: '#FAF8F5', border: '1px solid var(--border)', borderRadius: '10px', padding: '14px 16px', marginBottom: '16px' }}>
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: '11.5px', fontWeight: 700, color: 'var(--accent-cyan)' }}>
                {pendingSelection.problemId} • {pendingSelection.track}
              </div>
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px' }}>
                {pendingSelection.title}
              </div>
            </div>
            <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '24px', fontFamily: 'var(--font-sans)' }}>
              This selection is permanent and will be locked to your team ({team?.teamName} / {team?.teamId}). It cannot be changed after confirmation.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setPendingSelection(null)}
                disabled={submitting}
                style={{
                  background: '#FFFFFF',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  padding: '9px 18px',
                  fontFamily: 'var(--font-sans)',
                  fontSize: '13px',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  fontWeight: 500,
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSelection}
                disabled={submitting}
                style={{
                  background: 'var(--accent-amber-dark)',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '9px 22px',
                  fontFamily: 'var(--font-sans)',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: submitting ? 'not-allowed' : 'pointer',
                  boxShadow: '0 2px 6px rgba(217, 119, 6, 0.25)',
                }}
              >
                {submitting ? 'Locking Selection...' : 'Confirm & Lock Statement'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
