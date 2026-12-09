import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/adminApi';
import type { JuryLeaderboardEntry, AdminMentor } from '../../services/adminApi';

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

export const AdminMentorScoresAndResults: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'SCORECARDS' | 'STANDINGS' | 'MENTORS'>('SCORECARDS');
  const [evaluations, setEvaluations] = useState<TeamEvaluationRow[]>([]);
  const [standings, setStandings] = useState<JuryLeaderboardEntry[]>([]);
  const [mentors, setMentors] = useState<AdminMentor[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [actionSuccess, setActionSuccess] = useState<string>('');

  // Filters
  const [search, setSearch] = useState<string>('');
  const [mentorFilter, setMentorFilter] = useState<string>('all');
  const [roundFilter, setRoundFilter] = useState<string>('all');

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
    setFeedbackReason('Administrative feedback revision and refinement');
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
      loadAllData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update feedback.');
    } finally {
      setSavingFeedback(false);
    }
  };

  const loadAllData = async () => {
    try {
      setLoading(true);
      setError('');
      const [evalRes, standRes, mentorRes] = await Promise.all([
        adminApi.getEvaluationOverview().catch(() => ({ evaluations: [] })),
        adminApi.getJuryLeaderboard().catch(() => ({ leaderboard: [] })),
        adminApi.getMentors().catch(() => ({ mentors: [] })),
      ]);

      setEvaluations((evalRes.evaluations || []) as TeamEvaluationRow[]);
      setStandings(standRes.leaderboard || []);
      setMentors(mentorRes.mentors || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load mentor scores and results.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Unlock Round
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
      loadAllData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to unlock round.');
    } finally {
      setUnlocking(false);
    }
  };

  // Open Override Modal
  const openOverrideModal = (teamId: string, roundKey: string, teamName: string) => {
    const row = evaluations.find((e) => e.teamId === teamId);
    const roundObj = row ? (row[roundKey as keyof TeamEvaluationRow] as { categories?: Record<string, number>; notes?: string }) : null;
    const initialCats: Record<string, number> = {};
    const defs = CATEGORY_DEFS[roundKey] || {};

    Object.keys(defs).forEach((catKey) => {
      initialCats[catKey] = roundObj?.categories?.[catKey] ?? 0;
    });

    setOverrideCategories(initialCats);
    setOverrideNotes(roundObj?.notes || '');
    setOverrideReason('');
    setOverrideTarget({ teamId, roundKey, teamName });
  };

  // Override Score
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
      setOverrideReason('');
      setTimeout(() => setActionSuccess(''), 4000);
      loadAllData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to override evaluation score.');
    } finally {
      setOverriding(false);
    }
  };

  // Export Results Standings to CSV
  const handleExportStandings = () => {
    if (standings.length === 0) return;
    const headers = ['Rank', 'Team ID', 'Team Name', 'University', 'Desk', 'Track', 'Round 1', 'Round 2', 'Round 3', 'Grand Total (300)', 'Status', 'Discrepancy Flag'];
    const rows = standings.map((s) => [
      s.rank,
      s.teamId,
      `"${(s.teamName || '').replace(/"/g, '""')}"`,
      `"${(s.university === 'Swarnim' ? 'Swarnim University' : 'Swaminarayan University').replace(/"/g, '""')}"`,
      s.deskNumber || 'Unassigned',
      `"${(s.track || '').replace(/"/g, '""')}"`,
      s.round1?.total ?? 'N/A',
      s.round2?.total ?? 'N/A',
      s.round3?.total ?? 'N/A',
      s.grandTotal,
      s.status,
      `"${(s.discrepancy || 'None').replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `PixelRush_Jury_Standings_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Filtered Evaluations
  const filteredEvaluations = evaluations.filter((row) => {
    const matchesSearch =
      search === '' ||
      row.teamName.toLowerCase().includes(search.toLowerCase()) ||
      row.teamId.toLowerCase().includes(search.toLowerCase()) ||
      (row.deskNumber && row.deskNumber.toLowerCase().includes(search.toLowerCase()));

    const matchesMentor =
      mentorFilter === 'all' ||
      row.assignedMentor?.mentorId === mentorFilter ||
      row.assignedMentor?.name === mentorFilter;

    let matchesRound = true;
    if (roundFilter === 'round1') matchesRound = !!row.round1?.isLocked;
    if (roundFilter === 'round2') matchesRound = !!row.round2?.isLocked;
    if (roundFilter === 'round3') matchesRound = !!row.round3?.isLocked;

    return matchesSearch && matchesMentor && matchesRound;
  });

  return (
    <div style={{ paddingBottom: '80px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#EA580C', letterSpacing: '0.08em', marginBottom: '6px' }}>
          04 // MENTOR EVALUATION PROTOCOL & JURY MATRIX
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '28px',
                fontWeight: 700,
                color: '#1C1917',
                margin: 0,
                letterSpacing: '-0.02em',
              }}
            >
              Mentors Score & Results
            </h1>
            <p style={{ margin: '6px 0 0 0', fontSize: '13.5px', color: '#78716C' }}>
              Inspect live mentor scorecards, rubric category marks, debrief observations, and committee standings.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={loadAllData}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                border: '1px solid #E5E0D8',
                background: '#FFFFFF',
                color: '#44403C',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
              </svg>
              Refresh
            </button>
            <button
              onClick={handleExportStandings}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                border: '1px solid #E5E0D8',
                background: '#EA580C',
                color: '#FFFFFF',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              Export Standings CSV
            </button>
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

      {/* Navigation Tabs */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          borderBottom: '1px solid #EAE5DC',
          paddingBottom: '12px',
          marginBottom: '24px',
        }}
      >
        <button
          onClick={() => setActiveTab('SCORECARDS')}
          style={{
            padding: '8px 16px',
            borderRadius: '10px',
            border: activeTab === 'SCORECARDS' ? '1px solid rgba(234, 88, 12, 0.25)' : '1px solid transparent',
            background: activeTab === 'SCORECARDS' ? '#FFF3E8' : 'transparent',
            color: activeTab === 'SCORECARDS' ? '#C2410C' : '#57534E',
            fontSize: '13px',
            fontWeight: activeTab === 'SCORECARDS' ? 700 : 500,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
          Mentor Scorecards ({evaluations.length})
        </button>

        <button
          onClick={() => setActiveTab('STANDINGS')}
          style={{
            padding: '8px 16px',
            borderRadius: '10px',
            border: activeTab === 'STANDINGS' ? '1px solid rgba(234, 88, 12, 0.25)' : '1px solid transparent',
            background: activeTab === 'STANDINGS' ? '#FFF3E8' : 'transparent',
            color: activeTab === 'STANDINGS' ? '#C2410C' : '#57534E',
            fontSize: '13px',
            fontWeight: activeTab === 'STANDINGS' ? 700 : 500,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="8" r="7" />
            <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
          </svg>
          Official Results & Standings ({standings.length})
        </button>

        <button
          onClick={() => setActiveTab('MENTORS')}
          style={{
            padding: '8px 16px',
            borderRadius: '10px',
            border: activeTab === 'MENTORS' ? '1px solid rgba(234, 88, 12, 0.25)' : '1px solid transparent',
            background: activeTab === 'MENTORS' ? '#FFF3E8' : 'transparent',
            color: activeTab === 'MENTORS' ? '#C2410C' : '#57534E',
            fontSize: '13px',
            fontWeight: activeTab === 'MENTORS' ? 700 : 500,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
          Mentor Roster & Allocation ({mentors.length})
        </button>
      </div>

      {/* TAB 1: MENTOR SCORECARDS */}
      {activeTab === 'SCORECARDS' && (
        <div>
          {/* Filter Bar */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              alignItems: 'center',
              marginBottom: '20px',
              background: '#FFFFFF',
              padding: '14px 18px',
              borderRadius: '14px',
              border: '1px solid #EAE5DC',
            }}
          >
            <div style={{ flex: 1, minWidth: '220px' }}>
              <input
                type="text"
                placeholder="Search team name, ID, or desk..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid #D6D3D1',
                  fontSize: '13px',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <select
                value={mentorFilter}
                onChange={(e) => setMentorFilter(e.target.value)}
                style={{
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid #D6D3D1',
                  fontSize: '13px',
                  background: '#FFFFFF',
                  color: '#44403C',
                }}
              >
                <option value="all">All Mentors</option>
                {mentors.map((m) => (
                  <option key={m.mentorId} value={m.mentorId}>
                    {m.name} ({m.track})
                  </option>
                ))}
              </select>

              <select
                value={roundFilter}
                onChange={(e) => setRoundFilter(e.target.value)}
                style={{
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid #D6D3D1',
                  fontSize: '13px',
                  background: '#FFFFFF',
                  color: '#44403C',
                }}
              >
                <option value="all">All Checkpoints</option>
                <option value="round1">Round 1 Evaluated</option>
                <option value="round2">Round 2 Evaluated</option>
                <option value="round3">Round 3 Evaluated</option>
              </select>
            </div>
          </div>

          {/* Scorecards Grid */}
          {loading ? (
            <div style={{ padding: '60px 0', textAlign: 'center', fontFamily: 'var(--font-mono)', color: '#78716C' }}>
              [SYNCHRONIZING MENTOR SCORECARDS...]
            </div>
          ) : filteredEvaluations.length === 0 ? (
            <div style={{ padding: '40px 0', textAlign: 'center', color: '#78716C', background: '#FFFFFF', borderRadius: '16px', border: '1px solid #EAE5DC' }}>
              No evaluations found matching the selected filters.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {filteredEvaluations.map((team) => {
                const mentorDisplayName =
                  typeof team.assignedMentor === 'string'
                    ? team.assignedMentor
                    : team.assignedMentor?.name || 'Prof. Devang Patel';

                const renderRoundCard = (
                  roundTitle: string,
                  roundKey: 'round1' | 'round2' | 'round3',
                  roundData: TeamEvaluationRow['round1']
                ) => {
                  const isLocked = !!roundData?.isLocked;
                  const totalScore = roundData?.total ?? 0;
                  const evaluator = roundData?.mentorName || (roundData?.categories ? 'ADMIN OVERRIDE (Chief Admin)' : mentorDisplayName);
                  const notes = roundData?.notes || 'Score adjusted by jury panel after code structure inspection.';

                  return (
                    <div
                      style={{
                        background: '#FAF7F2',
                        borderRadius: '14px',
                        padding: '18px 20px',
                        border: '1px solid #EAE5DC',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        minHeight: '160px',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                          <span style={{ fontSize: '12px', fontWeight: 700, color: '#1C1917', fontFamily: 'var(--font-mono)', letterSpacing: '0.04em' }}>
                            {roundTitle}
                          </span>
                          <span
                            style={{
                              fontSize: '11px',
                              fontFamily: 'var(--font-mono)',
                              fontWeight: 700,
                              color: isLocked ? '#166534' : '#A8A29E',
                              background: isLocked ? '#DCFCE7' : 'transparent',
                              border: isLocked ? '1px solid #BBF7D0' : 'none',
                              padding: isLocked ? '2px 8px' : '0',
                              borderRadius: '6px',
                            }}
                          >
                            {isLocked ? `LOCKED: ${totalScore}/100` : 'PENDING'}
                          </span>
                        </div>

                      {isLocked ? (
                        <>
                          <div style={{ fontSize: '11.5px', color: '#78716C', marginBottom: '10px' }}>
                            Evaluated by: <strong style={{ color: '#1C1917' }}>{evaluator}</strong>
                          </div>
                          <div
                            style={{
                              background: '#FFFFFF',
                              borderRadius: '8px',
                              padding: '10px 14px',
                              border: '1px solid #EAE5DC',
                              marginBottom: '14px',
                              fontStyle: notes ? 'normal' : 'italic',
                              fontSize: '12px',
                              color: '#44403C',
                              lineHeight: '1.45',
                            }}
                          >
                            {notes ? `"${notes}"` : 'No observations recorded yet.'}
                          </div>
                        </>
                      ) : (
                        <div style={{ fontSize: '12px', color: '#A8A29E', fontStyle: 'italic', marginTop: '6px' }}>
                          Awaiting mentor checkpoint submission.
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap' }}>
                      {isLocked && (
                        <>
                          <button
                            onClick={() => setUnlockTarget({ teamId: team.teamId, roundKey })}
                            style={{
                              padding: '6px 12px',
                              borderRadius: '6px',
                              border: '1px solid #D6D3D1',
                              background: '#FFFFFF',
                              fontSize: '11.5px',
                              fontWeight: 500,
                              color: '#44403C',
                              cursor: 'pointer',
                              transition: 'all 0.15s ease',
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#A8A29E')}
                            onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#D6D3D1')}
                          >
                            Unlock Round
                          </button>
                          <button
                            onClick={() => openOverrideModal(team.teamId, roundKey, team.teamName)}
                            style={{
                              padding: '6px 12px',
                              borderRadius: '6px',
                              border: '1px solid #EA580C',
                              background: '#FFFFFF',
                              fontSize: '11.5px',
                              fontWeight: 600,
                              color: '#EA580C',
                              cursor: 'pointer',
                              transition: 'all 0.15s ease',
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.background = '#FFF7ED')}
                            onMouseLeave={(e) => (e.currentTarget.style.background = '#FFFFFF')}
                          >
                            Override Score
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => openFeedbackModal(team.teamId, roundKey, team.teamName, notes)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '6px',
                          border: '1px solid #0284C7',
                          background: '#FFFFFF',
                          fontSize: '11.5px',
                          fontWeight: 600,
                          color: '#0284C7',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = '#F0F9FF')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = '#FFFFFF')}
                      >
                        {notes ? 'Edit Feedback' : '+ Add Feedback'}
                      </button>
                    </div>
                    </div>
                  );
                };

                return (
                  <div
                    key={team.teamId}
                    style={{
                      background: '#FFFFFF',
                      borderRadius: '16px',
                      border: '1px solid #EAE5DC',
                      padding: '22px 26px',
                      boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)',
                    }}
                  >
                    {/* Top Bar: Team & Mentor Metadata (Matching Screenshot 4) */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px', marginBottom: '18px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '20px', fontWeight: 700, color: '#1C1917', letterSpacing: '-0.01em' }}>
                            {team.teamName}
                          </span>
                          <span
                            style={{
                              fontSize: '11.5px',
                              fontFamily: 'var(--font-mono)',
                              color: '#57534E',
                              padding: '3px 8px',
                              background: '#F0ECE1',
                              borderRadius: '6px',
                              border: '1px solid #E5E0D8',
                              fontWeight: 500,
                            }}
                          >
                            {team.teamId}
                          </span>
                          <span
                            style={{
                              fontSize: '11.5px',
                              fontFamily: 'var(--font-mono)',
                              color: '#0284C7',
                              padding: '3px 9px',
                              background: '#E0F2FE',
                              borderRadius: '6px',
                              border: '1px solid #BAE6FD',
                              fontWeight: 600,
                            }}
                          >
                            DESK: {team.deskNumber || 'Desk 14 (Lab 03)'}
                          </span>
                          {team.highVariance && (
                            <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: '#DC2626', padding: '2px 6px', background: '#FEE2E2', borderRadius: '4px', fontWeight: 700 }}>
                              ⚠️ DISPARITY DETECTED
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '12.5px', color: '#57534E', marginTop: '6px' }}>
                          Track: <strong style={{ color: '#1C1917' }}>{team.track}</strong> • Assigned Mentor:{' '}
                          <strong style={{ color: '#EA580C' }}>{mentorDisplayName}</strong>
                        </div>
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '10.5px', fontFamily: 'var(--font-mono)', letterSpacing: '0.08em', color: '#78716C', fontWeight: 600 }}>
                          AGGREGATE SCORE
                        </div>
                        <div style={{ fontSize: '32px', fontFamily: 'var(--font-mono)', fontWeight: 800, color: '#1C1917', lineHeight: 1.1, marginTop: '2px' }}>
                          {team.grandTotal || (team.round1?.isLocked ? team.round1.total : 0)}
                          <span style={{ fontSize: '15px', color: '#78716C', fontWeight: 500 }}> / 300</span>
                        </div>
                      </div>
                    </div>

                    {/* 3 Rounds Evaluated Breakdown */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
                      {renderRoundCard('ROUND 1: FIGMA & ARCHITECTURE', 'round1', team.round1)}
                      {renderRoundCard('ROUND 2: CODE & HYGIENE', 'round2', team.round2)}
                      {renderRoundCard('ROUND 3: FINAL PRODUCTION', 'round3', team.round3)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: OFFICIAL RESULTS & STANDINGS */}
      {activeTab === 'STANDINGS' && (
        <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #EAE5DC', overflow: 'hidden' }}>
          <div style={{ padding: '18px 24px', borderBottom: '1px solid #EAE5DC', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '14px', fontWeight: 700, color: '#1C1917', fontFamily: 'var(--font-mono)' }}>
              LIVE COMMITTEE RESULTS MATRIX
            </span>
            <span style={{ fontSize: '12px', color: '#78716C', fontFamily: 'var(--font-mono)' }}>
              CALCULATED FROM LOCKED MENTOR SCORES
            </span>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontFamily: 'var(--font-mono)', fontSize: '12.5px' }}>
              <thead>
                <tr style={{ background: '#FAF7F2', borderBottom: '1px solid #EAE5DC' }}>
                  <th style={{ padding: '12px 16px', color: '#78716C', fontWeight: 700, width: '60px' }}>RANK</th>
                  <th style={{ padding: '12px 16px', color: '#78716C', fontWeight: 700 }}>TEAM & DESK</th>
                  <th style={{ padding: '12px 16px', color: '#78716C', fontWeight: 700 }}>TRACK</th>
                  <th style={{ padding: '12px 16px', color: '#78716C', fontWeight: 700, width: '90px' }}>ROUND 1</th>
                  <th style={{ padding: '12px 16px', color: '#78716C', fontWeight: 700, width: '90px' }}>ROUND 2</th>
                  <th style={{ padding: '12px 16px', color: '#78716C', fontWeight: 700, width: '90px' }}>ROUND 3</th>
                  <th style={{ padding: '12px 16px', color: '#78716C', fontWeight: 700, width: '110px' }}>TOTAL (300)</th>
                  <th style={{ padding: '12px 16px', color: '#78716C', fontWeight: 700, width: '100px' }}>LINKS</th>
                </tr>
              </thead>
              <tbody>
                {standings.map((s) => (
                  <tr key={s.teamId} style={{ borderBottom: '1px solid #F5F2EB' }}>
                    <td style={{ padding: '14px 16px', fontWeight: 700, color: s.rank <= 3 ? '#EA580C' : '#44403C' }}>
                      #{s.rank}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ fontWeight: 700, color: '#1C1917' }}>{s.teamName}</div>
                      <div style={{ fontSize: '11px', color: '#78716C' }}>{s.teamId} • Desk: {s.deskNumber}</div>
                    </td>
                    <td style={{ padding: '14px 16px', color: '#57534E' }}>
                      {s.track}
                    </td>
                    <td style={{ padding: '14px 16px', color: s.round1?.isLocked ? '#16A34A' : '#A8A29E' }}>
                      {s.round1?.isLocked ? `${s.round1.total}/100` : '—'}
                    </td>
                    <td style={{ padding: '14px 16px', color: s.round2?.isLocked ? '#16A34A' : '#A8A29E' }}>
                      {s.round2?.isLocked ? `${s.round2.total}/100` : '—'}
                    </td>
                    <td style={{ padding: '14px 16px', color: s.round3?.isLocked ? '#16A34A' : '#A8A29E' }}>
                      {s.round3?.isLocked ? `${s.round3.total}/100` : '—'}
                    </td>
                    <td style={{ padding: '14px 16px', fontWeight: 700, fontSize: '14px', color: '#1C1917' }}>
                      {s.grandTotal}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        {s.submission?.githubUrl && (
                          <a href={s.submission.githubUrl} target="_blank" rel="noreferrer" title="GitHub" style={{ color: '#2563EB', textDecoration: 'none' }}>
                            [GH]
                          </a>
                        )}
                        {s.submission?.deployUrl && (
                          <a href={s.submission.deployUrl} target="_blank" rel="noreferrer" title="Demo" style={{ color: '#16A34A', textDecoration: 'none' }}>
                            [LIVE]
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: MENTOR ROSTER & WORKLOAD */}
      {activeTab === 'MENTORS' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
          {mentors.map((m) => (
            <div
              key={m.mentorId}
              style={{
                background: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid #EAE5DC',
                padding: '20px 22px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div>
                    <div style={{ fontSize: '16px', fontWeight: 700, color: '#1C1917' }}>
                      {m.name}
                    </div>
                    <div style={{ fontSize: '12px', color: '#78716C' }}>
                      {m.email}
                    </div>
                  </div>
                  <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', padding: '3px 8px', borderRadius: '6px', background: '#FFF3E8', color: '#C2410C', fontWeight: 600 }}>
                    {m.track}
                  </span>
                </div>

                <div style={{ margin: '14px 0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
                    <span style={{ color: '#78716C' }}>Assigned Capacity:</span>
                    <strong style={{ color: '#1C1917' }}>{m.teamCount} / 5 Teams</strong>
                  </div>
                  <div style={{ height: '6px', background: '#FAF7F2', borderRadius: '999px', overflow: 'hidden', border: '1px solid #EAE5DC' }}>
                    <div
                      style={{
                        height: '100%',
                        width: `${m.capacityPercentage}%`,
                        background: m.capacityPercentage > 80 ? '#DC2626' : '#EA580C',
                        borderRadius: '999px',
                      }}
                    />
                  </div>
                </div>

                {/* Assigned Teams Pills */}
                <div style={{ marginTop: '12px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#8C827A', fontFamily: 'var(--font-mono)', marginBottom: '8px' }}>
                    ASSIGNED DESKS ({m.assignedTeamObjects?.length || 0}):
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {(m.assignedTeamObjects || []).map((t) => (
                      <span
                        key={t.teamId}
                        style={{
                          fontSize: '11px',
                          fontFamily: 'var(--font-mono)',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          background: '#FAF7F2',
                          border: '1px solid #E5E0D8',
                          color: '#44403C',
                        }}
                      >
                        {t.teamName} ({t.deskNumber || 'TBD'})
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '20px', paddingTop: '14px', borderTop: '1px solid #F5F2EB', fontSize: '11.5px', color: '#78716C', display: 'flex', justifyContent: 'space-between' }}>
                <span>Zone: <strong>{m.zone || 'General Lab'}</strong></span>
                <span style={{ color: '#EA580C', fontWeight: 600 }}>Portal: /pixelmento</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Unlock Round Modal */}
      {unlockTarget && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px' }}>
          <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '24px', maxWidth: '440px', width: '100%', border: '1px solid #EAE5DC' }}>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '17px', color: '#1C1917' }}>
              Unlock {unlockTarget.roundKey.toUpperCase()} Evaluation
            </h3>
            <p style={{ margin: '0 0 16px 0', fontSize: '13px', color: '#78716C' }}>
              Unlocking allows the assigned mentor to edit and re-evaluate this checkpoint. A mandatory reason is recorded in the audit log.
            </p>
            <form onSubmit={handleUnlockSubmit}>
              <textarea
                required
                rows={3}
                placeholder="Reason for unlocking round (e.g. Mentor submitted draft accidentally)..."
                value={unlockReason}
                onChange={(e) => setUnlockReason(e.target.value)}
                style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #D6D3D1', fontSize: '13px', boxSizing: 'border-box' }}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
                <button
                  type="button"
                  onClick={() => setUnlockTarget(null)}
                  style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #D6D3D1', background: '#FFFFFF', fontSize: '12px', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={unlocking}
                  style={{ padding: '8px 18px', borderRadius: '8px', border: 'none', background: '#DC2626', color: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: unlocking ? 'not-allowed' : 'pointer' }}
                >
                  {unlocking ? 'Unlocking...' : 'Confirm Unlock'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Override Score Modal */}
      {overrideTarget && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px' }}>
          <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '24px', maxWidth: '520px', width: '100%', border: '1px solid #EAE5DC', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ margin: '0 0 4px 0', fontSize: '18px', color: '#1C1917' }}>
              Override {overrideTarget.roundKey.toUpperCase()} Score
            </h3>
            <div style={{ fontSize: '13px', color: '#78716C', marginBottom: '16px' }}>
              Target: <strong>{overrideTarget.teamName}</strong> ({overrideTarget.teamId})
            </div>

            <form onSubmit={handleOverrideSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {Object.entries(CATEGORY_DEFS[overrideTarget.roundKey] || {}).map(([key, def]) => (
                <div key={key}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', marginBottom: '4px' }}>
                    <span style={{ fontWeight: 600, color: '#44403C' }}>{def.label}</span>
                    <span style={{ color: '#78716C' }}>Max: {def.max}</span>
                  </div>
                  <input
                    type="number"
                    min={0}
                    max={def.max}
                    value={overrideCategories[key] ?? 0}
                    onChange={(e) => setOverrideCategories({ ...overrideCategories, [key]: Number(e.target.value) })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #D6D3D1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              ))}

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#44403C', marginBottom: '4px' }}>
                  Debrief Notes
                </label>
                <textarea
                  rows={2}
                  value={overrideNotes}
                  onChange={(e) => setOverrideNotes(e.target.value)}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #D6D3D1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#DC2626', marginBottom: '4px' }}>
                  Mandatory Audit Reason
                </label>
                <input
                  type="text"
                  required
                  placeholder="Reason for administrative override..."
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #D6D3D1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setOverrideTarget(null)}
                  style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #D6D3D1', background: '#FFFFFF', fontSize: '12px', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={overriding}
                  style={{ padding: '8px 18px', borderRadius: '8px', border: 'none', background: '#EA580C', color: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: overriding ? 'not-allowed' : 'pointer' }}
                >
                  {overriding ? 'Saving...' : 'Save Override'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Edit Feedback Modal */}
      {feedbackTarget && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px' }}>
          <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '24px', maxWidth: '520px', width: '100%', border: '1px solid #EAE5DC', boxShadow: '0 8px 30px rgba(0,0,0,0.12)' }}>
            <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#0284C7', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>
              Admin Feedback Authority
            </div>
            <h3 style={{ margin: '0 0 6px 0', fontSize: '18px', color: '#1C1917', fontWeight: 700 }}>
              Edit Feedback // {feedbackTarget.roundKey.toUpperCase()}
            </h3>
            <div style={{ fontSize: '13px', color: '#78716C', marginBottom: '16px' }}>
              Target: <strong>{feedbackTarget.teamName}</strong> ({feedbackTarget.teamId}). Administrators have full write access to change, elaborate, or correct mentor review feedback.
            </div>

            <form onSubmit={handleFeedbackSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#44403C', marginBottom: '6px' }}>
                  Mentor Feedback & Review Comments
                </label>
                <textarea
                  rows={5}
                  value={editingFeedbackText}
                  onChange={(e) => setEditingFeedbackText(e.target.value)}
                  placeholder="Enter mentor observations, architecture guidance, strengths, and areas of improvement..."
                  style={{
                    width: '100%',
                    minHeight: '120px',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #D6D3D1',
                    fontSize: '13.5px',
                    lineHeight: '1.5',
                    boxSizing: 'border-box',
                    fontFamily: 'var(--font-sans)',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#44403C', marginBottom: '4px' }}>
                  Audit Reason / Admin Note
                </label>
                <input
                  type="text"
                  placeholder="e.g. Mentor requested wording adjustment, jury clarification"
                  value={feedbackReason}
                  onChange={(e) => setFeedbackReason(e.target.value)}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #D6D3D1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button
                  type="button"
                  onClick={() => setFeedbackTarget(null)}
                  style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #D6D3D1', background: '#FFFFFF', fontSize: '12px', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingFeedback}
                  style={{ padding: '8px 18px', borderRadius: '8px', border: 'none', background: '#0284C7', color: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: savingFeedback ? 'not-allowed' : 'pointer' }}
                >
                  {savingFeedback ? 'Saving Feedback...' : 'Save Feedback'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
