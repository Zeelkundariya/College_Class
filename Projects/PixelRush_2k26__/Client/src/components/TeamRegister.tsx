import React, { useState } from 'react';

// NOTE: This form currently stores submission data in localStorage and updates local state.
// A real backend API endpoint (e.g. POST /api/teams/register) must be connected before live launch.

interface MemberData {
  name: string;
  rollNo: string;
}

interface TeamRegistrationData {
  teamName: string;
  member1: MemberData;
  member2: MemberData;
  member3: MemberData;
  member4: MemberData;
  confirmedRule: boolean;
  timestamp?: string;
}

const INITIAL_STATE: TeamRegistrationData = {
  teamName: '',
  member1: { name: '', rollNo: '' },
  member2: { name: '', rollNo: '' },
  member3: { name: '', rollNo: '' },
  member4: { name: '', rollNo: '' },
  confirmedRule: false,
};

export const TeamRegister: React.FC = () => {
  const [formData, setFormData] = useState<TeamRegistrationData>(() => {
    try {
      const saved = localStorage.getItem('pixelrush_team_submission');
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore fallback
    }
    return INITIAL_STATE;
  });

  const [isSubmitted, setIsSubmitted] = useState<boolean>(() => {
    try {
      return !!localStorage.getItem('pixelrush_team_submission');
    } catch {
      return false;
    }
  });

  const [errorMsg, setErrorMsg] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.teamName.trim()) {
      setErrorMsg('Please enter a team name.');
      return;
    }

    if (
      !formData.member1.name.trim() ||
      !formData.member1.rollNo.trim() ||
      !formData.member2.name.trim() ||
      !formData.member2.rollNo.trim() ||
      !formData.member3.name.trim() ||
      !formData.member3.rollNo.trim() ||
      !formData.member4.name.trim() ||
      !formData.member4.rollNo.trim()
    ) {
      setErrorMsg('All 4 team members with their full name and roll number are required.');
      return;
    }

    if (!formData.confirmedRule) {
      setErrorMsg('You must confirm that your team meets the 3 boys + 1 girl composition rule.');
      return;
    }

    const payload = {
      ...formData,
      timestamp: new Date().toISOString(),
    };

    try {
      localStorage.setItem('pixelrush_team_submission', JSON.stringify(payload));
      setIsSubmitted(true);
    } catch {
      setIsSubmitted(true);
    }
  };

  const handleReset = () => {
    try {
      localStorage.removeItem('pixelrush_team_submission');
    } catch {
      // ignore
    }
    setFormData(INITIAL_STATE);
    setIsSubmitted(false);
    setErrorMsg('');
  };

  return (
    <section
      id="register"
      style={{
        padding: '84px 0',
        borderBottom: '1px solid var(--border)',
        background: 'transparent',
      }}
    >
      <div className="container">
        <div style={{ maxWidth: '680px', marginBottom: '36px' }}>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              color: 'var(--accent-amber-dark)',
              letterSpacing: '0.08em',
              marginBottom: '8px',
            }}
          >
            07 // ROSTER REGISTRATION
          </div>
          <h2
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 'clamp(26px, 3.8vw, 38px)',
              fontWeight: 700,
              color: 'var(--text-primary)',
              letterSpacing: '-0.03em',
            }}
          >
            Register Your Team
          </h2>
          <p style={{ fontSize: '15px', color: 'var(--text-secondary)', marginTop: '8px', lineHeight: 1.6 }}>
            Participation is mandatory for every CodingGita student. Lock in your team name and 4
            member rosters ahead of hackathon kick-off.
          </p>
        </div>

        {/* Form Area - Boxless Specification Layout */}
        <div style={{ maxWidth: '820px' }}>
          {isSubmitted ? (
            /* Success confirmation state */
            <div style={{ padding: '24px 0' }}>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: 'var(--accent-amber-dark)',
                  letterSpacing: '0.06em',
                  marginBottom: '12px',
                }}
              >
                STATUS // CONFIRMATION LOGGED
              </div>
              <h3
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '24px',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  marginBottom: '12px',
                }}
              >
                Team "{formData.teamName}" Details Recorded
              </h3>
              <p
                style={{
                  fontSize: '14px',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.6,
                  marginBottom: '28px',
                }}
              >
                Your 4-member roster has been saved locally for verification by the CodingGita
                Hackathon Committee. Table allocations and track credentials will be assigned on 05
                October morning.
              </p>

              {/* Roster overview - Ledger style */}
              <div
                style={{
                  borderTop: '1px solid var(--border)',
                  borderBottom: '1px solid var(--border)',
                  padding: '20px 0',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '13px',
                  marginBottom: '28px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                <div style={{ color: 'var(--text-muted)', fontSize: '11px', letterSpacing: '0.06em' }}>
                  REGISTERED ROSTER
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>01. {formData.member1.name}</span>
                  <span style={{ color: 'var(--text-muted)' }}>{formData.member1.rollNo} // Boy</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>02. {formData.member2.name}</span>
                  <span style={{ color: 'var(--text-muted)' }}>{formData.member2.rollNo} // Boy</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>03. {formData.member3.name}</span>
                  <span style={{ color: 'var(--text-muted)' }}>{formData.member3.rollNo} // Boy</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--accent-amber-dark)', fontWeight: 600 }}>
                  <span>04. {formData.member4.name}</span>
                  <span>{formData.member4.rollNo} // Girl (Compulsory)</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleReset}
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  fontWeight: 600,
                  background: 'none',
                  border: '1px solid var(--border-strong)',
                  color: 'var(--text-primary)',
                  padding: '10px 20px',
                  cursor: 'pointer',
                }}
              >
                Edit / Resubmit Roster
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              {errorMsg && (
                <div
                  style={{
                    borderLeft: '2px solid #991B1B',
                    padding: '8px 12px',
                    color: '#991B1B',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '12px',
                    marginBottom: '24px',
                  }}
                >
                  ERROR // {errorMsg}
                </div>
              )}

              {/* Team Name Input */}
              <div style={{ marginBottom: '36px' }}>
                <label
                  htmlFor="team-name"
                  style={{
                    display: 'block',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '11px',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    letterSpacing: '0.06em',
                    marginBottom: '8px',
                  }}
                >
                  01 / TEAM DESIGNATION *
                </label>
                <input
                  id="team-name"
                  type="text"
                  value={formData.teamName}
                  onChange={(e) => setFormData({ ...formData, teamName: e.target.value })}
                  placeholder="e.g., VectorShift, NullPointer, CanvasCraft"
                  className="spec-input"
                  style={{
                    width: '100%',
                    padding: '10px 0',
                    fontSize: '16px',
                  }}
                />
              </div>

              {/* Roster Input Slots */}
              <div style={{ marginBottom: '36px' }}>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '11px',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    letterSpacing: '0.06em',
                    borderBottom: '1px solid var(--border)',
                    paddingBottom: '10px',
                    marginBottom: '20px',
                    display: 'flex',
                    justifyContent: 'space-between',
                  }}
                >
                  <span>02 / TEAM MEMBERS (EXACTLY 4 REQUIRED)</span>
                  <span style={{ color: 'var(--accent-amber-dark)' }}>3 BOYS + 1 GIRL</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {[
                    { key: 'member1', label: 'Member 1 (Boy)', placeholder: 'Full Name', roleKey: 'member1' as const },
                    { key: 'member2', label: 'Member 2 (Boy)', placeholder: 'Full Name', roleKey: 'member2' as const },
                    { key: 'member3', label: 'Member 3 (Boy)', placeholder: 'Full Name', roleKey: 'member3' as const },
                    {
                      key: 'member4',
                      label: 'Member 4 (Girl — Compulsory)',
                      placeholder: 'Full Name',
                      roleKey: 'member4' as const,
                      highlight: true,
                    },
                  ].map((m, idx) => (
                    <div
                      key={m.key}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'minmax(180px, 1.2fr) minmax(180px, 1fr)',
                        gap: '24px',
                        borderBottom: '1px solid var(--border)',
                        paddingBottom: '16px',
                      }}
                    >
                      <div>
                        <span
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '11px',
                            color: m.highlight ? 'var(--accent-amber-dark)' : 'var(--text-muted)',
                            display: 'block',
                            marginBottom: '6px',
                            fontWeight: 600,
                          }}
                        >
                          [0{idx + 1}] {m.label}
                        </span>
                        <input
                          type="text"
                          value={formData[m.roleKey].name}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              [m.roleKey]: { ...formData[m.roleKey], name: e.target.value },
                            })
                          }
                          placeholder={m.placeholder}
                          className="spec-input"
                          style={{
                            width: '100%',
                            padding: '8px 0',
                            fontSize: '14px',
                          }}
                        />
                      </div>
                      <div>
                        <span
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '11px',
                            color: 'var(--text-muted)',
                            display: 'block',
                            marginBottom: '6px',
                            fontWeight: 600,
                          }}
                        >
                          ROLL NUMBER
                        </span>
                        <input
                          type="text"
                          value={formData[m.roleKey].rollNo}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              [m.roleKey]: { ...formData[m.roleKey], rollNo: e.target.value },
                            })
                          }
                          placeholder="e.g. CG2026-084"
                          className="spec-input"
                          style={{
                            width: '100%',
                            padding: '8px 0',
                            fontSize: '14px',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Confirmation Checkbox */}
              <div style={{ marginBottom: '32px' }}>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '12px',
                    cursor: 'pointer',
                    fontSize: '13px',
                    lineHeight: 1.6,
                    color: 'var(--text-primary)',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={formData.confirmedRule}
                    onChange={(e) => setFormData({ ...formData, confirmedRule: e.target.checked })}
                    style={{ marginTop: '3px', cursor: 'pointer', accentColor: 'var(--accent-amber)' }}
                  />
                  <span>
                    We confirm that our team strictly meets the{' '}
                    <strong>3 boys + 1 girl composition rule</strong>, and all 4 members are enrolled
                    students at CodingGita who will attend in-person.
                  </span>
                </label>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '13px',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  background: 'var(--panel-dark)',
                  color: '#FFFFFF',
                  border: '1px solid var(--border-dark)',
                  padding: '14px 28px',
                  cursor: 'pointer',
                  transition: 'background 0.15s ease, border-color 0.15s ease',
                  width: '100%',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'var(--accent-amber)';
                  e.currentTarget.style.borderColor = 'var(--accent-amber-dark)';
                  e.currentTarget.style.color = '#000000';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'var(--panel-dark)';
                  e.currentTarget.style.borderColor = 'var(--border-dark)';
                  e.currentTarget.style.color = '#FFFFFF';
                }}
              >
                SUBMIT TEAM REGISTRATION
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
