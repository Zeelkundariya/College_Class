import React, { useState, useEffect, useCallback } from 'react';
import { mentorTeamsApi } from '../../services/mentorApi';
import type { TeamDirectoryItem, TeamDetailData } from '../../services/mentorApi';

export const MentorTeams: React.FC = () => {
  const [teams, setTeams] = useState<TeamDirectoryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedTrack, setSelectedTrack] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Modal states
  const [inspectedTeam, setInspectedTeam] = useState<TeamDetailData | null>(null);
  const [flaggingTeamId, setFlaggingTeamId] = useState<string | null>(null);
  const [flagReason, setFlagReason] = useState<string>('Pre-existing Code');
  const [flagDetails, setFlagDetails] = useState<string>('');
  const [submittingFlag, setSubmittingFlag] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadTeams = useCallback(async () => {
    try {
      const data = await mentorTeamsApi.getTeams(selectedTrack !== 'ALL' ? selectedTrack : undefined, searchQuery);
      setTeams(data.teams);
    } catch (err: any) {
      console.error('Failed to fetch teams directory:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedTrack, searchQuery]);

  useEffect(() => {
    loadTeams();
  }, [loadTeams]);

  const handleOpenInspect = async (teamId: string) => {
    try {
      const detail = await mentorTeamsApi.getTeamDetails(teamId);
      setInspectedTeam(detail);
    } catch (err: any) {
      alert(err.message || 'Could not load team details.');
    }
  };

  const handleOpenFlag = (teamId: string) => {
    setFlaggingTeamId(teamId);
    setFlagReason('Pre-existing Code');
    setFlagDetails('');
    setStatusMsg(null);
  };

  const handleConfirmFlag = async () => {
    if (!flaggingTeamId) return;
    setSubmittingFlag(true);
    setStatusMsg(null);
    try {
      await mentorTeamsApi.flagViolation(flaggingTeamId, flagReason, flagDetails);
      setStatusMsg({ type: 'success', text: `Rule violation logged against ${flaggingTeamId}.` });
      setFlaggingTeamId(null);
      await loadTeams();
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message || 'Failed to submit violation report.' });
    } finally {
      setSubmittingFlag(false);
    }
  };

  const filteredTeams = teams.filter((t) => {
    if (statusFilter === 'SOS') {
      return t.activeSos.status === 'PENDING' || t.activeSos.status === 'ON_THE_WAY';
    }
    if (statusFilter === 'FINAL_SUBMITTED') {
      return t.submission?.isLocked;
    }
    if (statusFilter === 'DRAFT_SUBMITTED') {
      return t.submission?.isDraft && !t.submission?.isLocked;
    }
    if (statusFilter === 'FLAGGED') {
      return t.flagsCount > 0;
    }
    return true;
  });

  const tracks = ['ALL', ...Array.from(new Set(teams.map((t) => t.track).filter(Boolean)))];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '36px', maxWidth: '1100px', margin: '0 auto', paddingBottom: '60px' }}>
      {/* Header */}
      <div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--accent-amber-dark)', letterSpacing: '0.08em', marginBottom: '6px' }}>
          TEAMS DIRECTORY // FLOOR OVERVIEW
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-mono)', fontSize: 'clamp(26px, 3.8vw, 36px)', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>
              Floor Directory & Teams
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '6px' }}>
              View desk allocations, repositories, team rosters, and evaluation progress.
            </p>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-muted)' }}>
              TEAMS REGISTERED
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)' }}>
              {teams.length}
            </div>
          </div>
        </div>

        {statusMsg && (
          <div style={{ marginTop: '16px', borderLeft: `2px solid ${statusMsg.type === 'success' ? 'var(--accent-cyan)' : '#991B1B'}`, padding: '6px 12px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-primary)' }}>
            {statusMsg.type === 'success' ? 'SUCCESS // ' : 'NOTICE // '}
            {statusMsg.text}
          </div>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div
        style={{
          borderTop: '1px solid var(--border)',
          borderBottom: '1px solid var(--border)',
          padding: '16px 0',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', alignItems: 'baseline' }}>
          {/* Search box */}
          <div style={{ flex: '1 1 280px' }}>
            <input
              type="text"
              placeholder="Search team ID, name, or desk #..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="spec-input"
              style={{ width: '100%', fontSize: '13px' }}
            />
          </div>

          {/* Status filter buttons */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {[
              { id: 'ALL', label: 'All Teams' },
              { id: 'SOS', label: 'Active SOS' },
              { id: 'FINAL_SUBMITTED', label: 'Final Submissions' },
              { id: 'FLAGGED', label: 'Flagged' },
            ].map((sf) => {
              const active = statusFilter === sf.id;
              return (
                <button
                  key={sf.id}
                  type="button"
                  onClick={() => setStatusFilter(sf.id)}
                  style={{
                    background: active ? '#18181B' : '#FFFFFF',
                    border: active ? '1px solid #18181B' : '1px solid var(--border)',
                    borderRadius: '8px',
                    padding: '6px 14px',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '12.5px',
                    fontWeight: active ? 600 : 500,
                    color: active ? '#FFFFFF' : '#4A4742',
                    cursor: 'pointer',
                    boxShadow: active ? '0 1px 3px rgba(0,0,0,0.1)' : '0 1px 2px rgba(0,0,0,0.02)',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {sf.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Track selector boxes */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Track:
          </span>
          {tracks.map((tr) => {
            const active = selectedTrack === tr;
            return (
              <button
                key={tr}
                type="button"
                onClick={() => setSelectedTrack(tr)}
                style={{
                  background: active ? 'var(--accent-amber-dark)' : '#FFFFFF',
                  border: active ? '1px solid var(--accent-amber-dark)' : '1px solid var(--border)',
                  borderRadius: '6px',
                  fontFamily: 'var(--font-sans)',
                  fontSize: '11.5px',
                  fontWeight: active ? 600 : 500,
                  color: active ? '#FFFFFF' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  padding: '4px 10px',
                  boxShadow: active ? '0 1px 2px rgba(180,83,9,0.2)' : 'none',
                  transition: 'all 0.15s ease',
                }}
              >
                {tr}
              </button>
            );
          })}
        </div>
      </div>

      {/* Real Table */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px 0', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
          Loading team directory...
        </div>
      ) : filteredTeams.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px 0', borderBottom: '1px solid var(--border)', fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--text-muted)' }}>
          // NO TEAMS MATCH CRITERIA
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontFamily: 'var(--font-mono)',
              fontSize: '12px',
              textAlign: 'left',
            }}
          >
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '12px 0', color: 'var(--text-muted)', fontWeight: 600, fontSize: '11px' }}>DESK</th>
                <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontWeight: 600, fontSize: '11px' }}>TEAM / ID</th>
                <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontWeight: 600, fontSize: '11px' }}>TRACK</th>
                <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontWeight: 600, fontSize: '11px' }}>DELIVERABLES</th>
                <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontWeight: 600, fontSize: '11px' }}>SCORES</th>
                <th style={{ padding: '12px 0', color: 'var(--text-muted)', fontWeight: 600, fontSize: '11px', textAlign: 'right' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredTeams.map((team) => {
                const hasSos = team.activeSos.status === 'PENDING' || team.activeSos.status === 'ON_THE_WAY';
                return (
                  <tr
                    key={team.teamId}
                    style={{
                      borderBottom: '1px solid var(--border)',
                    }}
                  >
                    {/* Desk */}
                    <td style={{ padding: '16px 0', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {team.deskNumber || '—'}
                    </td>

                    {/* Team */}
                    <td style={{ padding: '16px 16px' }}>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{team.teamName}</div>
                      <div style={{ fontSize: '11px', color: 'var(--accent-amber-dark)', marginTop: '2px' }}>
                        {team.teamId} {hasSos && <span style={{ color: '#991B1B', fontWeight: 700 }}>[SOS ACTIVE]</span>}
                      </div>
                    </td>

                    {/* Track */}
                    <td style={{ padding: '16px 16px', color: 'var(--text-secondary)' }}>
                      <div>{team.track}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>{team.memberCount} Members</div>
                    </td>

                    {/* Deliverables */}
                    <td style={{ padding: '16px 16px' }}>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        {team.submission.githubUrl && (
                          <a href={team.submission.githubUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--accent-cyan)', textDecoration: 'none' }}>
                            GitHub ↗
                          </a>
                        )}
                        {team.submission.figmaUrl && (
                          <a href={team.submission.figmaUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--accent-amber-dark)', textDecoration: 'none' }}>
                            Figma ↗
                          </a>
                        )}
                        {team.submission.deployUrl && (
                          <a href={team.submission.deployUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--text-primary)', textDecoration: 'none' }}>
                            Live ↗
                          </a>
                        )}
                        {!team.submission.githubUrl && !team.submission.figmaUrl && (
                          <span style={{ color: 'var(--text-muted)' }}>None</span>
                        )}
                      </div>
                    </td>

                    {/* Scores */}
                    <td style={{ padding: '16px 16px' }}>
                      <div style={{ display: 'flex', gap: '8px', fontSize: '11px' }}>
                        <span style={{ color: team.scores.r1Locked ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                          R1:{team.scores.round1Total}
                        </span>
                        <span style={{ color: team.scores.r2Locked ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                          R2:{team.scores.round2Total}
                        </span>
                        <span style={{ color: team.scores.r3Locked ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                          R3:{team.scores.round3Total}
                        </span>
                      </div>
                    </td>

                    {/* Actions */}
                    <td style={{ padding: '16px 0', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                        <button
                          type="button"
                          onClick={() => handleOpenInspect(team.teamId)}
                          style={{
                            background: 'none',
                            border: '1px solid var(--border-strong)',
                            padding: '4px 10px',
                            fontFamily: 'var(--font-mono)',
                            fontSize: '11px',
                            color: 'var(--text-primary)',
                            cursor: 'pointer',
                          }}
                        >
                          Details →
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenFlag(team.teamId)}
                          style={{
                            background: 'none',
                            border: '1px solid #991B1B',
                            padding: '4px 8px',
                            fontFamily: 'var(--font-mono)',
                            fontSize: '11px',
                            color: '#991B1B',
                            cursor: 'pointer',
                          }}
                        >
                          Flag
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Team Details Modal */}
      {inspectedTeam && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 3000,
            background: 'rgba(18, 18, 21, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            backdropFilter: 'blur(4px)',
          }}
          onClick={() => setInspectedTeam(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '600px',
              maxHeight: '85vh',
              overflowY: 'auto',
              background: '#FAF8F5',
              border: '1px solid var(--border-strong)',
              padding: '28px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--accent-amber-dark)', fontWeight: 700 }}>
                  TEAM DOSSIER
                </div>
                <h2 style={{ fontFamily: 'var(--font-mono)', fontSize: '20px', fontWeight: 700, margin: '4px 0 0 0', color: 'var(--text-primary)' }}>
                  {inspectedTeam.teamName} ({inspectedTeam.deskNumber || 'NO DESK'})
                </h2>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  ID: {inspectedTeam.teamId} • Track: {inspectedTeam.track}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setInspectedTeam(null)}
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  padding: '4px 10px',
                  background: 'none',
                  border: '1px solid var(--border-strong)',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                }}
              >
                Close ✕
              </button>
            </div>

            {/* Members Roster */}
            <div style={{ marginBottom: '24px' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px' }}>
                ROSTER ({inspectedTeam.members.length})
              </div>
              <div style={{ borderTop: '1px solid var(--border)' }}>
                {inspectedTeam.members.map((m) => (
                  <div
                    key={m.email}
                    style={{
                      padding: '10px 0',
                      borderBottom: '1px solid var(--border)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'baseline',
                    }}
                  >
                    <div>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 700 }}>{m.name}</span>
                      {m.role === 'LEADER' && (
                        <span style={{ marginLeft: '8px', fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--accent-amber-dark)' }}>
                          [LEADER]
                        </span>
                      )}
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)' }}>
                        {m.email}
                      </div>
                    </div>
                    {m.github && (
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--accent-cyan)' }}>
                        @{m.github}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Submission Status */}
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px' }}>
                SUBMISSION STATUS
              </div>
              <div style={{ borderTop: '1px solid var(--border)', padding: '12px 0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Status:</span>
                  <span style={{ fontWeight: 700, color: inspectedTeam.submission?.isLocked ? 'var(--text-primary)' : 'var(--accent-amber-dark)' }}>
                    {inspectedTeam.submission?.isLocked ? 'Locked' : 'Draft'}
                  </span>
                </div>
                {inspectedTeam.submission?.receiptCode && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Receipt Code:</span>
                    <span style={{ fontWeight: 700, color: 'var(--accent-cyan)' }}>{inspectedTeam.submission.receiptCode}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Flag Violation Modal */}
      {flaggingTeamId && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 3000,
            background: 'rgba(18, 18, 21, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            backdropFilter: 'blur(4px)',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '480px',
              background: '#FAF8F5',
              border: '1px solid var(--border-strong)',
              padding: '28px',
            }}
          >
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, color: '#991B1B', marginBottom: '4px' }}>
              REPORT RULE INFRACTION
            </div>
            <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 16px 0' }}>
              Flag Team {flaggingTeamId}
            </h3>

            <div style={{ marginBottom: '16px' }}>
              <label htmlFor="flag-reason" style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                INFRACTION CATEGORY
              </label>
              <select
                id="flag-reason"
                value={flagReason}
                onChange={(e) => setFlagReason(e.target.value)}
                className="spec-input"
                style={{ width: '100%', fontSize: '13px' }}
              >
                <option value="Pre-existing Code">Pre-existing Codebase / Repository</option>
                <option value="External Plagiarism">External Plagiarism</option>
                <option value="Rule Evasion">Rule Evasion / Unauthorized Tools</option>
                <option value="Conduct">Conduct Violation</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label htmlFor="flag-details" style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                DETAILS & OBSERVATIONS
              </label>
              <textarea
                id="flag-details"
                rows={3}
                placeholder="Detail the issue, commit, or link observed..."
                value={flagDetails}
                onChange={(e) => setFlagDetails(e.target.value)}
                className="spec-textarea"
                style={{ width: '100%', fontSize: '13px' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setFlaggingTeamId(null)}
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  padding: '8px 16px',
                  background: 'none',
                  border: '1px solid var(--border-strong)',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmFlag}
                disabled={submittingFlag}
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  fontWeight: 700,
                  padding: '8px 20px',
                  background: '#991B1B',
                  color: '#FFFFFF',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                {submittingFlag ? 'Logging...' : 'Confirm Flag'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
