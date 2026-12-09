import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/adminApi';

interface TeamEvaluationRow {
  teamId: string;
  teamName: string;
  deskNumber?: string;
  assignedMentor?: { mentorId?: string; name: string; track: string };
  track: string;
  round1: { total?: number; isLocked: boolean; mentorName?: string; notes?: string; categories?: Record<string, number>; status: string } | null;
  round2: { total?: number; isLocked: boolean; mentorName?: string; notes?: string; categories?: Record<string, number>; status: string } | null;
  round3: { total?: number; isLocked: boolean; mentorName?: string; notes?: string; categories?: Record<string, number>; status: string } | null;
  grandTotal: number;
  highVariance: boolean;
  flagsCount: number;
}

const CATEGORY_DEFS: Record<string, Record<string, { label: string; max: number }>> = {
  round1: {
    technicalArchitecture: { label: 'Technical Architecture', max: 30 },
    problemUnderstanding: { label: 'Problem Understanding', max: 30 },
    wireframesFigma: { label: 'Figma Specifications', max: 20 },
    milestonePacing: { label: 'Milestone Pacing', max: 20 },
  },
  round2: {
    codeQualityStructure: { label: 'Code Quality & Structure', max: 30 },
    coreLogicIntegration: { label: 'Core Logic Integration', max: 25 },
    gitHygieneCommits: { label: 'Git Hygiene & Commits', max: 20 },
    midwayProgressFeasibility: { label: 'Midway Progress Feasibility', max: 25 },
  },
  round3: {
    featureCompleteness: { label: 'Feature Completeness', max: 30 },
    uiPolishUxPolish: { label: 'UI & UX Polish', max: 25 },
    innovationEdge: { label: 'Innovation Edge', max: 25 },
    presentationClarity: { label: 'Presentation & Defense', max: 20 },
  },
};

export const AdminEvaluationOverrides: React.FC = () => {
  const [evaluations, setEvaluations] = useState<TeamEvaluationRow[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [actionSuccess, setActionSuccess] = useState<string>('');
  const [search, setSearch] = useState<string>('');

  // Unlock Modal
  const [unlockTarget, setUnlockTarget] = useState<{ teamId: string; roundKey: string } | null>(null);
  const [unlockReason, setUnlockReason] = useState<string>('');
  const [unlocking, setUnlocking] = useState<boolean>(false);

  // Override Modal
  const [overrideTarget, setOverrideTarget] = useState<{ teamId: string; roundKey: string; teamName: string } | null>(null);
  const [overrideCategories, setOverrideCategories] = useState<Record<string, number>>({});
  const [overrideNotes, setOverrideNotes] = useState<string>('');
  const [overrideReason, setOverrideReason] = useState<string>('');
  const [overriding, setOverriding] = useState<boolean>(false);

  // Edit Feedback Modal
  const [feedbackTarget, setFeedbackTarget] = useState<{ teamId: string; roundKey: string; teamName: string } | null>(null);
  const [editingFeedbackText, setEditingFeedbackText] = useState<string>('');
  const [feedbackReason, setFeedbackReason] = useState<string>('');
  const [savingFeedback, setSavingFeedback] = useState<boolean>(false);

  const openFeedbackModal = (teamId: string, roundKey: string, teamName: string, initialNotes: string = '') => {
    setFeedbackTarget({ teamId, roundKey, teamName });
    setEditingFeedbackText(initialNotes || '');
    setFeedbackReason('Administrative feedback revision');
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackTarget) return;

    try {
      setSavingFeedback(true);
      setError('');
      const res = await adminApi.updateEvaluationFeedback({
        teamId: feedbackTarget.teamId,
        roundKey: feedbackTarget.roundKey,
        feedback: editingFeedbackText,
        reason: feedbackReason.trim() || 'Admin feedback update',
      });
      setActionSuccess(res.message);
      setFeedbackTarget(null);
      setEditingFeedbackText('');
      setFeedbackReason('');
      setTimeout(() => setActionSuccess(''), 4000);
      loadEvaluations();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update feedback.');
    } finally {
      setSavingFeedback(false);
    }
  };

  const loadEvaluations = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await adminApi.getEvaluationOverview();
      setEvaluations(res.evaluations as TeamEvaluationRow[]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to fetch evaluation overview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvaluations();
  }, []);

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!unlockTarget || !unlockReason.trim()) return;

    try {
      setUnlocking(true);
      setError('');
      const res = await adminApi.unlockEvaluationRound(unlockTarget.teamId, unlockTarget.roundKey, unlockReason.trim());
      setActionSuccess(res.message);
      setUnlockTarget(null);
      setUnlockReason('');
      setTimeout(() => setActionSuccess(''), 4000);
      loadEvaluations();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to unlock round.');
    } finally {
      setUnlocking(false);
    }
  };

  const openOverrideModal = (teamId: string, roundKey: string, teamName: string) => {
    const row = evaluations.find((e) => e.teamId === teamId);
    const roundObj = row ? row[roundKey as keyof TeamEvaluationRow] as { categories?: Record<string, number>; notes?: string } : null;
    const initialCats: Record<string, number> = {};
    const defs = CATEGORY_DEFS[roundKey] || {};

    Object.keys(defs).forEach((k) => {
      initialCats[k] = roundObj?.categories?.[k] || 0;
    });

    setOverrideTarget({ teamId, roundKey, teamName });
    setOverrideCategories(initialCats);
    setOverrideNotes(roundObj?.notes || '');
    setOverrideReason('Official jury committee review adjustment');
  };

  const handleOverrideSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideTarget || !overrideReason.trim()) return;

    try {
      setOverriding(true);
      setError('');
      const res = await adminApi.overrideEvaluationScore({
        teamId: overrideTarget.teamId,
        roundKey: overrideTarget.roundKey,
        categories: overrideCategories,
        notes: overrideNotes,
        reason: overrideReason.trim(),
      });
      setActionSuccess(res.message);
      setOverrideTarget(null);
      setTimeout(() => setActionSuccess(''), 4000);
      loadEvaluations();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save score override.');
    } finally {
      setOverriding(false);
    }
  };

  const calculateTotal = (cats: Record<string, number>) => {
    return Object.values(cats).reduce((acc, v) => acc + (Number(v) || 0), 0);
  };

  const filtered = evaluations.filter((e) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      e.teamId.toLowerCase().includes(q) ||
      e.teamName.toLowerCase().includes(q) ||
      (e.assignedMentor?.name && e.assignedMentor.name.toLowerCase().includes(q))
    );
  });

  return (
    <div style={{ paddingBottom: '80px' }}>
      {/* Spec Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          marginBottom: '32px',
          borderBottom: '1px solid var(--border)',
          paddingBottom: '20px',
        }}
      >
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--accent)', fontWeight: 700, letterSpacing: '0.08em', marginBottom: '6px' }}>
            04 / EVALUATION REVIEWS & JURY OVERRIDES
          </div>
          <h1 style={{ fontFamily: 'var(--font-mono)', fontSize: '24px', fontWeight: 700, margin: 0, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            Scorecards & Overrides Matrix
          </h1>
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Audit three-round evaluation scores, unlock submitted scores, and record jury adjustments.
          </div>
        </div>

        <button
          onClick={loadEvaluations}
          style={{
            padding: '8px 16px',
            background: 'transparent',
            border: '1px solid var(--border)',
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          REFRESH MATRIX
        </button>
      </div>

      {actionSuccess && (
        <div style={{ padding: '10px 16px', background: '#ECFDF5', borderLeft: '3px solid #10B981', color: '#065F46', fontFamily: 'var(--font-mono)', fontSize: '12px', marginBottom: '24px' }}>
          ✓ {actionSuccess}
        </div>
      )}
      {error && (
        <div style={{ padding: '10px 16px', background: '#FEF2F2', borderLeft: '3px solid #DC2626', color: '#991B1B', fontFamily: 'var(--font-mono)', fontSize: '12px', marginBottom: '24px' }}>
          ✗ {error}
        </div>
      )}

      {/* Search Bar */}
      <div style={{ marginBottom: '32px', maxWidth: '520px' }}>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter by Team ID, Name, or Mentor..."
          className="spec-input"
          style={{
            width: '100%',
            padding: '8px 0',
            fontFamily: 'var(--font-mono)',
            fontSize: '12px',
          }}
        />
      </div>

      {/* Boxless Table */}
      {loading ? (
        <div style={{ padding: '60px 0', textAlign: 'center', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
          [AGGREGATING THREE-ROUND SCORECARDS & VARIANCE METRICS...]
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ padding: '40px 0', textAlign: 'center', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
          No score records found matching criteria.
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '14px 16px 14px 0', color: 'var(--text-muted)', fontWeight: 700, fontSize: '11px', letterSpacing: '0.06em', width: '140px' }}>TEAM & DESK</th>
                <th style={{ padding: '14px 16px', color: 'var(--text-muted)', fontWeight: 700, fontSize: '11px', letterSpacing: '0.06em' }}>EVALUATING MENTOR</th>
                <th style={{ padding: '14px 16px', color: 'var(--text-muted)', fontWeight: 700, fontSize: '11px', letterSpacing: '0.06em', width: '100px' }}>ROUND 1</th>
                <th style={{ padding: '14px 16px', color: 'var(--text-muted)', fontWeight: 700, fontSize: '11px', letterSpacing: '0.06em', width: '100px' }}>ROUND 2</th>
                <th style={{ padding: '14px 16px', color: 'var(--text-muted)', fontWeight: 700, fontSize: '11px', letterSpacing: '0.06em', width: '100px' }}>ROUND 3</th>
                <th style={{ padding: '14px 16px', color: 'var(--text-muted)', fontWeight: 700, fontSize: '11px', letterSpacing: '0.06em', width: '110px' }}>TOTAL (300)</th>
                <th style={{ padding: '14px 0 14px 16px', color: 'var(--text-muted)', fontWeight: 700, fontSize: '11px', letterSpacing: '0.06em', textAlign: 'right' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr
                  key={row.teamId}
                  style={{
                    borderBottom: '1px solid var(--border)',
                  }}
                >
                  {/* Team */}
                  <td style={{ padding: '16px 16px 16px 0', verticalAlign: 'top' }}>
                    <div style={{ fontWeight: 700, color: 'var(--accent)' }}>{row.teamId}</div>
                    <div style={{ color: 'var(--text-primary)', fontWeight: 600, marginTop: '2px' }}>{row.teamName}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                      {row.deskNumber || 'Desk Unassigned'}
                    </div>
                    {row.highVariance && (
                      <div style={{ marginTop: '4px', color: '#991B1B', fontSize: '10px', fontWeight: 700 }}>
                        ⚠ HIGH VARIANCE (&gt;20 PTS)
                      </div>
                    )}
                  </td>

                  {/* Mentor */}
                  <td style={{ padding: '16px', verticalAlign: 'top' }}>
                    <div style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{row.assignedMentor?.name || 'Unassigned'}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>{row.track}</div>
                  </td>

                  {/* Round 1 */}
                  <td style={{ padding: '16px', verticalAlign: 'top' }}>
                    {row.round1 ? (
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                          {row.round1.total || 0} / 100
                        </div>
                        <div style={{ fontSize: '10px', color: row.round1.isLocked ? '#065F46' : 'var(--accent)', fontWeight: 600, marginTop: '2px' }}>
                          {row.round1.isLocked ? '● LOCKED' : '○ DRAFT'}
                        </div>
                      </div>
                    ) : (
                      <span style={{ color: 'var(--text-muted)' }}>—</span>
                    )}
                  </td>

                  {/* Round 2 */}
                  <td style={{ padding: '16px', verticalAlign: 'top' }}>
                    {row.round2 ? (
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                          {row.round2.total || 0} / 100
                        </div>
                        <div style={{ fontSize: '10px', color: row.round2.isLocked ? '#065F46' : 'var(--accent)', fontWeight: 600, marginTop: '2px' }}>
                          {row.round2.isLocked ? '● LOCKED' : '○ DRAFT'}
                        </div>
                      </div>
                    ) : (
                      <span style={{ color: 'var(--text-muted)' }}>—</span>
                    )}
                  </td>

                  {/* Round 3 */}
                  <td style={{ padding: '16px', verticalAlign: 'top' }}>
                    {row.round3 ? (
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                          {row.round3.total || 0} / 100
                        </div>
                        <div style={{ fontSize: '10px', color: row.round3.isLocked ? '#065F46' : 'var(--accent)', fontWeight: 600, marginTop: '2px' }}>
                          {row.round3.isLocked ? '● LOCKED' : '○ DRAFT'}
                        </div>
                      </div>
                    ) : (
                      <span style={{ color: 'var(--text-muted)' }}>—</span>
                    )}
                  </td>

                  {/* Grand Total */}
                  <td style={{ padding: '16px', verticalAlign: 'top' }}>
                    <span style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>
                      {row.grandTotal}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}> / 300</span>
                  </td>

                  {/* Actions */}
                  <td style={{ padding: '16px 0 16px 16px', verticalAlign: 'top', textAlign: 'right' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        {(['round1', 'round2', 'round3'] as const).map((rKey) => {
                          const rData = row[rKey];
                          const isLocked = rData?.isLocked;
                          return (
                            <button
                              key={rKey}
                              onClick={() => {
                                if (isLocked) {
                                  setUnlockTarget({ teamId: row.teamId, roundKey: rKey });
                                  setUnlockReason('');
                                } else {
                                  openOverrideModal(row.teamId, rKey, row.teamName);
                                }
                              }}
                              style={{
                                padding: '4px 8px',
                                background: 'transparent',
                                border: '1px solid var(--border)',
                                color: isLocked ? 'var(--text-primary)' : 'var(--accent)',
                                fontSize: '10px',
                                fontFamily: 'var(--font-mono)',
                                cursor: 'pointer',
                                fontWeight: 700,
                              }}
                            >
                              {rKey.toUpperCase().replace('ROUND', 'R')}: {isLocked ? 'UNLOCK' : 'SET'}
                            </button>
                          );
                        })}
                      </div>

                      <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginTop: '4px' }}>
                        <button
                          onClick={() => openOverrideModal(row.teamId, 'round1', row.teamName)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--text-muted)',
                            fontSize: '11px',
                            cursor: 'pointer',
                            textDecoration: 'underline',
                            padding: 0,
                          }}
                        >
                          Override Score →
                        </button>
                        <button
                          onClick={() => {
                            const latestNotes = row.round1?.notes || row.round2?.notes || row.round3?.notes || '';
                            openFeedbackModal(row.teamId, 'round1', row.teamName, latestNotes);
                          }}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--accent-cyan)',
                            fontSize: '11px',
                            cursor: 'pointer',
                            textDecoration: 'underline',
                            padding: 0,
                          }}
                        >
                          Edit Feedback →
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Unlock Round Modal */}
      {unlockTarget && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(28, 25, 23, 0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px',
          }}
        >
          <div style={{ background: '#FAF8F5', border: '1px solid var(--border-strong)', maxWidth: '480px', width: '100%', padding: '32px' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#991B1B', fontWeight: 700, marginBottom: '6px' }}>
              SCORECARD UNLOCK DISPATCH
            </div>
            <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '18px', fontWeight: 700, margin: '0 0 12px 0', color: 'var(--text-primary)' }}>
              Unlock {unlockTarget.roundKey.toUpperCase()} for Team {unlockTarget.teamId}
            </h3>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '20px' }}>
              Unlocking reopens this round for mentor revisions. A mandatory reason is required for the audit log.
            </p>

            <form onSubmit={handleUnlockSubmit}>
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  REASON FOR UNLOCKING *
                </label>
                <textarea
                  required
                  rows={3}
                  value={unlockReason}
                  onChange={(e) => setUnlockReason(e.target.value)}
                  placeholder="e.g. Official jury appeal granted, rubric revision requested"
                  className="spec-textarea"
                  style={{ width: '100%' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => setUnlockTarget(null)}
                  style={{ padding: '8px 16px', background: 'transparent', border: '1px solid var(--border)', fontFamily: 'var(--font-mono)', fontSize: '12px', cursor: 'pointer' }}
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={unlocking || !unlockReason.trim()}
                  style={{ padding: '8px 20px', background: '#991B1B', color: '#FFFFFF', border: 'none', fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 700, cursor: (unlocking || !unlockReason.trim()) ? 'not-allowed' : 'pointer' }}
                >
                  {unlocking ? 'UNLOCKING...' : 'CONFIRM UNLOCK'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Override Score Modal */}
      {overrideTarget && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(28, 25, 23, 0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px',
          }}
        >
          <div
            style={{
              background: '#FAF8F5',
              border: '1px solid var(--border-strong)',
              maxWidth: '560px',
              width: '100%',
              padding: '32px',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--accent)', fontWeight: 700, marginBottom: '6px' }}>
              JURY SCORE ADJUSTMENT
            </div>
            <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '18px', fontWeight: 700, margin: '0 0 6px 0', color: 'var(--text-primary)' }}>
              Override {overrideTarget.roundKey.toUpperCase()} — {overrideTarget.teamName} ({overrideTarget.teamId})
            </h3>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
              Adjust category points within allowable maximums. Total round score cannot exceed 100.
            </div>

            <form onSubmit={handleOverrideSubmit}>
              {CATEGORY_DEFS[overrideTarget.roundKey] && (
                <div style={{ marginBottom: '24px', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '16px 0' }}>
                  {Object.entries(CATEGORY_DEFS[overrideTarget.roundKey]).map(([catKey, def]) => (
                    <div key={catKey} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
                        {def.label} <span style={{ color: 'var(--text-muted)' }}>(Max {def.max})</span>
                      </span>
                      <input
                        type="number"
                        min={0}
                        max={def.max}
                        value={overrideCategories[catKey] ?? 0}
                        onChange={(e) => {
                          const val = Math.min(def.max, Math.max(0, Number(e.target.value) || 0));
                          setOverrideCategories((prev) => ({ ...prev, [catKey]: val }));
                        }}
                        className="spec-input"
                        style={{
                          width: '60px',
                          textAlign: 'right',
                          fontWeight: 700,
                          fontSize: '13px',
                        }}
                      />
                    </div>
                  ))}

                  <div style={{ borderTop: '1px dashed var(--border)', paddingTop: '12px', marginTop: '12px', display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 700 }}>
                    <span>TOTAL ROUND SCORE:</span>
                    <span style={{ color: calculateTotal(overrideCategories) > 100 ? '#991B1B' : 'var(--text-primary)' }}>
                      {calculateTotal(overrideCategories)} / 100
                    </span>
                  </div>
                </div>
              )}

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  EVALUATOR / COMMITTEE NOTES
                </label>
                <textarea
                  rows={2}
                  value={overrideNotes}
                  onChange={(e) => setOverrideNotes(e.target.value)}
                  placeholder="Official feedback notes..."
                  className="spec-textarea"
                  style={{ width: '100%' }}
                />
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  REASON FOR OVERRIDE (FOR AUDIT LOG) *
                </label>
                <input
                  type="text"
                  required
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  placeholder="e.g. Committee grade harmonization, recalculation"
                  className="spec-input"
                  style={{ width: '100%' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => setOverrideTarget(null)}
                  style={{ padding: '8px 16px', background: 'transparent', border: '1px solid var(--border)', fontFamily: 'var(--font-mono)', fontSize: '12px', cursor: 'pointer' }}
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={overriding || calculateTotal(overrideCategories) > 100}
                  style={{
                    padding: '8px 20px',
                    background: 'var(--text-primary)',
                    color: '#FFFFFF',
                    border: 'none',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: overriding ? 'not-allowed' : 'pointer',
                  }}
                >
                  {overriding ? 'RECORDING OVERRIDE...' : 'COMMIT OVERRIDE'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Edit Feedback Modal */}
      {feedbackTarget && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(28, 25, 23, 0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px',
          }}
        >
          <div style={{ background: '#FAF8F5', border: '1px solid var(--border-strong)', maxWidth: '520px', width: '100%', padding: '28px' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--accent)', fontWeight: 700, marginBottom: '6px' }}>
              ADMINISTRATIVE FEEDBACK REVISION
            </div>
            <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '18px', fontWeight: 700, margin: '0 0 8px 0', color: 'var(--text-primary)' }}>
              Edit Feedback: {feedbackTarget.teamName} ({feedbackTarget.teamId})
            </h3>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '18px' }}>
              As an administrator, you have full write access to update the mentor observation notes for {feedbackTarget.roundKey.toUpperCase()}.
            </p>

            <form onSubmit={handleFeedbackSubmit}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  FEEDBACK & REVIEW NOTES
                </label>
                <textarea
                  rows={4}
                  value={editingFeedbackText}
                  onChange={(e) => setEditingFeedbackText(e.target.value)}
                  placeholder="Enter mentor observations, recommendations, or architecture notes..."
                  className="spec-textarea"
                  style={{ width: '100%' }}
                />
              </div>

              <div style={{ marginBottom: '22px' }}>
                <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  REASON / AUDIT NOTE
                </label>
                <input
                  type="text"
                  value={feedbackReason}
                  onChange={(e) => setFeedbackReason(e.target.value)}
                  placeholder="e.g. Mentor request, jury clarification"
                  className="spec-input"
                  style={{ width: '100%' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => setFeedbackTarget(null)}
                  style={{ padding: '8px 16px', background: 'transparent', border: '1px solid var(--border)', fontFamily: 'var(--font-mono)', fontSize: '12px', cursor: 'pointer' }}
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={savingFeedback}
                  style={{ padding: '8px 20px', background: 'var(--text-primary)', color: '#FFFFFF', border: 'none', fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 700, cursor: savingFeedback ? 'not-allowed' : 'pointer' }}
                >
                  {savingFeedback ? 'SAVING...' : 'SAVE FEEDBACK'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
