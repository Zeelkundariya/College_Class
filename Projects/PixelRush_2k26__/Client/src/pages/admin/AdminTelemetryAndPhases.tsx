import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import type { Socket } from 'socket.io-client';
import { adminApi, getSocketUrl } from '../../services/adminApi';
import type { TelemetryData, EventPhasesData } from '../../services/adminApi';

interface PhaseSwitchConfig {
  key: keyof Omit<EventPhasesData, 'key' | 'countdownTarget' | 'submissionDeadline' | 'lastModifiedBy' | 'lastModifiedAt' | 'history'>;
  label: string;
  description: string;
  isDisruptive: boolean;
  activeLabel: string;
  inactiveLabel: string;
  icon: React.ReactNode;
}

const PHASE_SWITCHES: PhaseSwitchConfig[] = [
  {
    key: 'registrationsOpen',
    label: 'Team Log In',
    description: 'Allow registered teams to log in with Email, Team ID & Password.',
    isDisruptive: false,
    activeLabel: 'OPEN',
    inactiveLabel: 'CLOSED',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    key: 'problemStatementsReleased',
    label: 'Problem Statements',
    description: 'Make problem statements visible to students.',
    isDisruptive: true,
    activeLabel: 'RELEASED',
    inactiveLabel: 'LOCKED',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <polyline points="10 9 9 9 8 9" />
      </svg>
    ),
  },
  {
    key: 'submissionPortalUnlocked',
    label: 'Submission Portal',
    description: 'Allow students to submit their projects.',
    isDisruptive: true,
    activeLabel: 'OPEN',
    inactiveLabel: 'CLOSED',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="17 8 12 3 7 8" />
        <line x1="12" y1="3" x2="12" y2="15" />
      </svg>
    ),
  },
  {
    key: 'round1Active',
    label: 'Round 1 — Progress Evaluation',
    description: 'Enable mentors to evaluate Round 1 progress.',
    isDisruptive: false,
    activeLabel: 'OPEN',
    inactiveLabel: 'CLOSED',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
  },
  {
    key: 'round2Active',
    label: 'Round 2 — Evolution Evaluation',
    description: 'Enable mentors to evaluate Round 2 evolution.',
    isDisruptive: false,
    activeLabel: 'OPEN',
    inactiveLabel: 'CLOSED',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
  },
  {
    key: 'round3Active',
    label: 'Round 3 — Final Evaluation',
    description: 'Enable mentors to evaluate Round 3 completed projects.',
    isDisruptive: false,
    activeLabel: 'OPEN',
    inactiveLabel: 'CLOSED',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
        <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
        <path d="M4 22h16" />
        <path d="M10 14.66V17c0 .55-.45 1-1 1H7" />
        <path d="M14 14.66V17c0 .55.45 1 1 1h2" />
        <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
      </svg>
    ),
  },
  {
    key: 'certificatesEnabled',
    label: 'Pdf Generation',
    description: 'Allow teams to download submission PDFs and certificates.',
    isDisruptive: false,
    activeLabel: 'OPEN',
    inactiveLabel: 'CLOSED',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
];

export const AdminTelemetryAndPhases: React.FC = () => {
  const [phases, setPhases] = useState<EventPhasesData | null>(null);
  const [, setTelemetry] = useState<TelemetryData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [actionSuccess, setActionSuccess] = useState<string>('');

  // Modal State for Disruptive Toggles
  const [pendingToggle, setPendingToggle] = useState<{
    key: string;
    label: string;
    currentValue: boolean;
    newValue: boolean;
  } | null>(null);
  const [toggleReason, setToggleReason] = useState<string>('');
  const [processingToggle, setProcessingToggle] = useState<boolean>(false);

  // Countdown Date Inputs
  const [deadlineInput, setSubmissionDeadlineInput] = useState<string>('');
  const [countdownInput, setCountdownInput] = useState<string>('');
  const [updatingDates, setUpdatingDates] = useState<boolean>(false);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      const [tele, phaseRes] = await Promise.all([
        adminApi.getTelemetry().catch(() => null),
        adminApi.getPhases(),
      ]);
      setTelemetry(tele);
      setPhases(phaseRes.phases);

      if (phaseRes.phases.submissionDeadline) {
        setSubmissionDeadlineInput(new Date(phaseRes.phases.submissionDeadline).toISOString().slice(0, 16));
      }
      if (phaseRes.phases.countdownTarget) {
        setCountdownInput(new Date(phaseRes.phases.countdownTarget).toISOString().slice(0, 16));
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load control center state.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    let socket: Socket | null = null;
    try {
      socket = io(getSocketUrl(), { transports: ['polling', 'websocket'], upgrade: true });
      socket.on('phases:updated', (newPhases: EventPhasesData) => {
        if (newPhases) {
          setPhases(newPhases);
          if (newPhases.submissionDeadline) {
            setSubmissionDeadlineInput(new Date(newPhases.submissionDeadline).toISOString().slice(0, 16));
          }
          if (newPhases.countdownTarget) {
            setCountdownInput(new Date(newPhases.countdownTarget).toISOString().slice(0, 16));
          }
        }
      });
      socket.on('telemetry:updated', (newTele: TelemetryData) => {
        if (newTele) setTelemetry(newTele);
      });
    } catch (e) {
      console.error('Socket connection error in AdminTelemetryAndPhases:', e);
    }

    const interval = setInterval(loadData, 30000);
    return () => {
      clearInterval(interval);
      socket?.disconnect();
    };
  }, []);

  const handleToggleClick = (config: PhaseSwitchConfig, desiredValue: boolean) => {
    if (!phases) return;
    const currentValue = Boolean(phases[config.key]);
    if (currentValue === desiredValue) return; // Already in desired state

    if (config.isDisruptive) {
      setPendingToggle({
        key: config.key,
        label: config.label,
        currentValue,
        newValue: desiredValue,
      });
      setToggleReason('');
    } else {
      executeToggle(config.key, desiredValue, 'Standard phase toggle');
    }
  };

  const executeToggle = async (key: string, value: boolean, reason: string) => {
    try {
      setProcessingToggle(true);
      setError('');
      const res = await adminApi.togglePhase(key, value, reason);
      setPhases(res.phases);
      setActionSuccess(res.message);
      setPendingToggle(null);
      setTimeout(() => setActionSuccess(''), 4000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update phase.');
    } finally {
      setProcessingToggle(false);
    }
  };

  const handleSaveDates = async () => {
    try {
      setUpdatingDates(true);
      setError('');
      const res = await adminApi.updateCountdown({
        submissionDeadline: deadlineInput ? new Date(deadlineInput).toISOString() : undefined,
        countdownTarget: countdownInput ? new Date(countdownInput).toISOString() : undefined,
        reason: 'Administrator updated schedule deadlines',
      });
      setPhases(res.phases);
      setActionSuccess('Event deadlines updated successfully.');
      setTimeout(() => setActionSuccess(''), 4000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update schedule.');
    } finally {
      setUpdatingDates(false);
    }
  };

  // Determine current active high-level phase
  const getCurrentPhaseName = () => {
    if (!phases) return 'Setup Phase';
    if (phases.round3Active) return 'Round 3 Final Phase';
    if (phases.round2Active) return 'Round 2 Evolution Phase';
    if (phases.round1Active) return 'Round 1 Progress Phase';
    if (phases.submissionPortalUnlocked) return 'Submissions Open Phase';
    if (phases.problemStatementsReleased) return 'Hacking & Development Phase';
    if (phases.registrationsOpen) return 'Team Log In Open';
    return 'Setup Phase';
  };

  return (
    <div style={{ paddingBottom: '80px' }}>
      {/* Header (Matching Screenshot 2) */}
      <div style={{ marginBottom: '24px' }}>
        <h1
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '28px',
            fontWeight: 700,
            color: '#1C1917',
            margin: '0 0 6px 0',
            letterSpacing: '-0.02em',
          }}
        >
          Hackathon Control Center
        </h1>
        <p style={{ margin: 0, fontSize: '14px', color: '#78716C' }}>
          Manually control each phase of the hackathon event. Changes sync instantly to all dashboards.
        </p>

        {/* Current Phase Pill */}
        <div style={{ marginTop: '16px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 14px',
              borderRadius: '999px',
              background: '#E6F4EA',
              border: '1px solid #CEEAD6',
              color: '#137333',
              fontSize: '12.5px',
              fontWeight: 600,
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span>Current Phase: {getCurrentPhaseName()}</span>
          </div>
        </div>
      </div>

      {/* Notifications */}
      {actionSuccess && (
        <div style={{ padding: '12px 16px', background: '#F0FDF4', borderLeft: '4px solid #16A34A', color: '#166534', fontSize: '13px', borderRadius: '6px', marginBottom: '20px' }}>
          ✓ {actionSuccess}
        </div>
      )}
      {error && (
        <div style={{ padding: '12px 16px', background: '#FEF2F2', borderLeft: '4px solid #DC2626', color: '#991B1B', fontSize: '13px', borderRadius: '6px', marginBottom: '20px' }}>
          ✗ {error}
        </div>
      )}

      {/* Phase Switches 3-Column Card Grid (Matching Screenshot 2) */}
      {loading ? (
        <div style={{ padding: '60px 0', textAlign: 'center', fontFamily: 'var(--font-mono)', color: '#78716C' }}>
          [SYNCHRONIZING CONTROL CENTER GATES...]
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
            gap: '16px',
            marginBottom: '40px',
          }}
        >
          {PHASE_SWITCHES.map((cfg) => {
            const active = phases ? Boolean(phases[cfg.key]) : false;
            return (
              <div
                key={cfg.key}
                style={{
                  background: '#FFFFFF',
                  borderRadius: '16px',
                  border: '1px solid #EAE5DC',
                  padding: '20px 16px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)',
                  minHeight: '190px',
                  boxSizing: 'border-box',
                }}
              >
                {/* Card Top: Title & Status Badge */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '14px' }}>
                    <h3
                      style={{
                        margin: 0,
                        fontSize: '15.5px',
                        fontWeight: 700,
                        color: '#1C1917',
                        lineHeight: 1.3,
                      }}
                    >
                      {cfg.label}
                    </h3>

                    {/* Status Pill on Top Right */}
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        padding: '3px 8px',
                        borderRadius: '999px',
                        background: active ? '#E6F4EA' : '#FEE2E2',
                        color: active ? '#137333' : '#DC2626',
                        whiteSpace: 'nowrap',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      {active ? `✓ ${cfg.activeLabel}` : `✕ ${cfg.inactiveLabel}`}
                    </span>
                  </div>

                  {/* Icon + Description */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '10px',
                        background: '#FAF7F2',
                        border: '1px solid #EAE5DC',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#78716C',
                        flexShrink: 0,
                      }}
                    >
                      {cfg.icon}
                    </div>
                    <p style={{ margin: 0, fontSize: '12.5px', color: '#78716C', lineHeight: 1.4 }}>
                      {cfg.description}
                    </p>
                  </div>
                </div>

                {/* Card Bottom: Two-Button Segmented Switch (Screenshot 2 Styling) */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '10px',
                  }}
                >
                  {/* Left Button: OPEN / RELEASED / GENERATED */}
                  <button
                    type="button"
                    onClick={() => handleToggleClick(cfg, true)}
                    disabled={processingToggle}
                    style={{
                      padding: '10px 14px',
                      borderRadius: '10px',
                      border: active ? 'none' : '1px solid #E5E0D8',
                      background: active ? '#92400E' : '#FFFFFF',
                      color: active ? '#FFFFFF' : '#78716C',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      cursor: processingToggle ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      transition: 'all 0.15s ease',
                      boxShadow: active ? '0 2px 6px rgba(146, 64, 14, 0.25)' : 'none',
                    }}
                  >
                    <span>✓</span>
                    <span>{cfg.activeLabel}</span>
                  </button>

                  {/* Right Button: CLOSED / LOCKED / PENDING */}
                  <button
                    type="button"
                    onClick={() => handleToggleClick(cfg, false)}
                    disabled={processingToggle}
                    style={{
                      padding: '10px 14px',
                      borderRadius: '10px',
                      border: !active ? 'none' : '1px solid #E5E0D8',
                      background: !active ? '#92400E' : '#FFFFFF',
                      color: !active ? '#FFFFFF' : '#78716C',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      cursor: processingToggle ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      transition: 'all 0.15s ease',
                      boxShadow: !active ? '0 2px 6px rgba(146, 64, 14, 0.25)' : 'none',
                    }}
                  >
                    <span>✕</span>
                    <span>{cfg.inactiveLabel}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Countdown Deadlines Section */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: '16px',
          padding: '24px',
          border: '1px solid #EAE5DC',
          marginBottom: '32px',
        }}
      >
        <h2 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: 700, color: '#1C1917', fontFamily: 'var(--font-mono)' }}>
          Submission Deadlines & Schedule Matrix
        </h2>
        <p style={{ margin: '0 0 20px 0', fontSize: '13px', color: '#78716C' }}>
          Synchronize public countdown timer targets and hard submission cutoffs across all portals.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#44403C', marginBottom: '6px' }}>
              SUBMISSION DEADLINE
            </label>
            <input
              type="datetime-local"
              value={deadlineInput}
              onChange={(e) => setSubmissionDeadlineInput(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '8px',
                border: '1px solid #D6D3D1',
                fontSize: '13px',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#44403C', marginBottom: '6px' }}>
              COUNTDOWN TARGET
            </label>
            <input
              type="datetime-local"
              value={countdownInput}
              onChange={(e) => setCountdownInput(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '8px',
                border: '1px solid #D6D3D1',
                fontSize: '13px',
                boxSizing: 'border-box',
              }}
            />
          </div>
        </div>

        <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
          <button
            onClick={handleSaveDates}
            disabled={updatingDates}
            style={{
              padding: '10px 20px',
              borderRadius: '8px',
              border: 'none',
              background: '#EA580C',
              color: '#FFFFFF',
              fontSize: '13px',
              fontWeight: 600,
              cursor: updatingDates ? 'not-allowed' : 'pointer',
            }}
          >
            {updatingDates ? 'Updating...' : 'Save Schedule Deadlines'}
          </button>
        </div>
      </div>

      {/* Confirmation Modal for Disruptive Toggles */}
      {pendingToggle && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px',
          }}
        >
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: '16px',
              padding: '24px',
              maxWidth: '460px',
              width: '100%',
              border: '1px solid #EAE5DC',
            }}
          >
            <h3 style={{ margin: '0 0 8px 0', fontSize: '17px', color: '#1C1917' }}>
              Confirm Gate State Change: {pendingToggle.label}
            </h3>
            <p style={{ margin: '0 0 16px 0', fontSize: '13px', color: '#78716C' }}>
              You are setting this event phase to <strong>{pendingToggle.newValue ? 'ACTIVE / OPEN' : 'INACTIVE / LOCKED'}</strong>. This affects student access across all client portals.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                executeToggle(pendingToggle.key, pendingToggle.newValue, toggleReason || 'Admin confirmed disruptive gate switch');
              }}
            >
              <textarea
                rows={2}
                placeholder="Reason for audit log (optional)..."
                value={toggleReason}
                onChange={(e) => setToggleReason(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: '1px solid #D6D3D1',
                  fontSize: '13px',
                  boxSizing: 'border-box',
                }}
              />

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
                <button
                  type="button"
                  onClick={() => setPendingToggle(null)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: '1px solid #D6D3D1',
                    background: '#FFFFFF',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={processingToggle}
                  style={{
                    padding: '8px 18px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#92400E',
                    color: '#FFFFFF',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: processingToggle ? 'not-allowed' : 'pointer',
                  }}
                >
                  {processingToggle ? 'Saving...' : 'Confirm Toggle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
