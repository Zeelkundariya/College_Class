import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import type { Socket } from 'socket.io-client';
import { adminApi, getSocketUrl } from '../../services/adminApi';
import type { AdminTeam } from '../../services/adminApi';

export const AdminTeams: React.FC = () => {
  const [teams, setTeams] = useState<AdminTeam[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [actionSuccess, setActionSuccess] = useState<string>('');

  // Filters
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [universityFilter, setUniversityFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'desk' | 'score'>('name');

  // Add Team Modal
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [newTeamName, setNewTeamName] = useState<string>('');
  const [newUniversity, setNewUniversity] = useState<string>('');
  const [newDeskNumber, setNewDeskNumber] = useState<string>('');
  const [newPasscode, setNewPasscode] = useState<string>('');
  const [creatingTeam, setCreatingTeam] = useState<boolean>(false);
  const [createdCredentials, setCreatedCredentials] = useState<{ teamId: string; teamName: string; university: string; passcode: string } | null>(null);
  const [compositionConfirmed, setCompositionConfirmed] = useState<boolean>(false);

  // 4-member roster state (Member 1 = Leader)
  const [member1Name, setMember1Name] = useState<string>('');
  const [member1Email, setMember1Email] = useState<string>('');
  const [member1Github, setMember1Github] = useState<string>('');
  const [member2Name, setMember2Name] = useState<string>('');
  const [member2Email, setMember2Email] = useState<string>('');
  const [member2Github, setMember2Github] = useState<string>('');
  const [member3Name, setMember3Name] = useState<string>('');
  const [member3Email, setMember3Email] = useState<string>('');
  const [member3Github, setMember3Github] = useState<string>('');
  const [member4Name, setMember4Name] = useState<string>('');
  const [member4Email, setMember4Email] = useState<string>('');
  const [member4Github, setMember4Github] = useState<string>('');

  // View Details Modal
  const [viewingTeam, setViewingTeam] = useState<AdminTeam | null>(null);

  // Disqualify Modal
  const [disqualifyTarget, setDisqualifyTarget] = useState<AdminTeam | null>(null);
  const [disqualifyReason, setDisqualifyReason] = useState<string>('');
  const [disqualifying, setDisqualifying] = useState<boolean>(false);

  // Restore Action
  const [restoringTeamId, setRestoringTeamId] = useState<string | null>(null);

  const loadTeams = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await adminApi.getTeams(
        statusFilter === 'all' ? undefined : statusFilter,
        search,
        universityFilter === 'all' ? undefined : universityFilter
      );
      setTeams(res.teams);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to fetch registered teams.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeams();

    let socket: Socket | null = null;
    try {
      socket = io(getSocketUrl(), { transports: ['polling', 'websocket'], upgrade: true });
      socket.on('team:updated', () => loadTeams());
      socket.on('team:disqualified', () => loadTeams());
      socket.on('leaderboard:update', () => loadTeams());
      socket.on('phases:updated', () => loadTeams());
    } catch {
      // Socket fallback
    }

    return () => {
      socket?.disconnect();
    };
  }, [statusFilter, universityFilter]);

  // Add Team Submit
  const handleAddTeamSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName.trim() || !newUniversity || !compositionConfirmed) {
      if (!newUniversity) setError('Please select a University for this team.');
      return;
    }

    const requiredFields = [
      member1Name, member1Email, member1Github,
      member2Name, member2Email, member2Github,
      member3Name, member3Email, member3Github,
      member4Name, member4Email, member4Github,
    ];
    if (requiredFields.some(f => !f.trim())) return;

    try {
      setCreatingTeam(true);
      setError('');
      const res = await adminApi.createTeam({
        teamName: newTeamName.trim(),
        university: newUniversity as 'SU' | 'Swarnim',
        leaderName: member1Name.trim(),
        leaderEmail: member1Email.trim(),
        leaderGithub: member1Github.trim() || undefined,
        deskNumber: newDeskNumber.trim() || undefined,
        password: newPasscode.trim() || undefined,
      });

      setCreatedCredentials({
        teamId: res.team.teamId,
        teamName: res.team.teamName,
        university: res.team.university || newUniversity,
        passcode: res.passcode,
      });

      setActionSuccess(`Team ${res.team.teamName} successfully onboarded.`);
      setNewTeamName('');
      setNewUniversity('');
      setNewDeskNumber('');
      setNewPasscode('');
      setMember1Name(''); setMember1Email(''); setMember1Github('');
      setMember2Name(''); setMember2Email(''); setMember2Github('');
      setMember3Name(''); setMember3Email(''); setMember3Github('');
      setMember4Name(''); setMember4Email(''); setMember4Github('');
      setCompositionConfirmed(false);
      loadTeams();
      setTimeout(() => setActionSuccess(''), 5000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create team.');
    } finally {
      setCreatingTeam(false);
    }
  };

  // Disqualify Submit
  const handleDisqualifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disqualifyTarget || !disqualifyReason.trim()) return;

    try {
      setDisqualifying(true);
      setError('');
      const res = await adminApi.disqualifyTeam(disqualifyTarget.teamId, disqualifyReason.trim());
      setActionSuccess(res.message || `Team ${disqualifyTarget.teamName} has been disqualified.`);
      setDisqualifyTarget(null);
      setDisqualifyReason('');
      loadTeams();
      setTimeout(() => setActionSuccess(''), 5000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to disqualify team.');
    } finally {
      setDisqualifying(false);
    }
  };

  // Restore Team
  const handleRestore = async (teamId: string) => {
    try {
      setRestoringTeamId(teamId);
      setError('');
      const res = await adminApi.restoreTeam(teamId);
      setActionSuccess(res.message || `Team restored to active status.`);
      loadTeams();
      setTimeout(() => setActionSuccess(''), 4000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to restore team.');
    } finally {
      setRestoringTeamId(null);
    }
  };

  // Filter & Sort
  const filteredAndSortedTeams = teams
    .filter((t) => {
      if (universityFilter !== 'all' && t.university && t.university !== universityFilter) {
        return false;
      }
      if (search.trim() === '') return true;
      const q = search.toLowerCase();
      const leaderName = t.members?.find((m) => m.role === 'LEADER')?.name || '';
      const uniName = t.university === 'Swarnim' ? 'swarnim university' : 'swaminarayan university';
      return (
        t.teamName.toLowerCase().includes(q) ||
        t.teamId.toLowerCase().includes(q) ||
        leaderName.toLowerCase().includes(q) ||
        (t.university && (t.university.toLowerCase().includes(q) || uniName.includes(q))) ||
        (t.deskNumber && t.deskNumber.toLowerCase().includes(q)) ||
        (t.problemStatementId && t.problemStatementId.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => {
      if (sortBy === 'name') return a.teamName.localeCompare(b.teamName);
      if (sortBy === 'desk') return (a.deskNumber || '').localeCompare(b.deskNumber || '');
      if (sortBy === 'score') {
        const scoreA = (a.scores?.round1?.total || 0) + (a.scores?.round2?.total || 0) + (a.scores?.round3?.total || 0);
        const scoreB = (b.scores?.round1?.total || 0) + (b.scores?.round2?.total || 0) + (b.scores?.round3?.total || 0);
        return scoreB - scoreA;
      }
      return 0;
    });

  return (
    <div style={{ paddingBottom: '80px' }}>
      {/* Header (Screenshot 1 Style) */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ fontSize: '12px', color: '#8C827A', marginBottom: '6px' }}>
          Console &gt; <strong style={{ color: '#1C1917' }}>Teams List</strong>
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
              Teams Management
            </h1>
            <p style={{ margin: '6px 0 0 0', fontSize: '13.5px', color: '#78716C' }}>
              Manage all registered hackathon teams, view details, and audit profiles.
            </p>
          </div>

          <button
            onClick={() => {
              setCreatedCredentials(null);
              setShowAddModal(true);
            }}
            style={{
              padding: '10px 18px',
              borderRadius: '10px',
              border: 'none',
              background: '#EA580C',
              color: '#FFFFFF',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 2px 8px rgba(234, 88, 12, 0.25)',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
             Add Team
          </button>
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

      {/* Search and Filters Bar (Screenshot 1 Layout) */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: '16px',
          padding: '16px 20px',
          border: '1px solid #EAE5DC',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '16px',
          marginBottom: '28px',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.02)',
        }}
      >
        {/* Search Input */}
        <div style={{ flex: 1, minWidth: '260px', position: 'relative' }}>
          <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#A8A29E' }}>
            🔍
          </span>
          <input
            type="text"
            placeholder="Search by team name or leader..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 14px 10px 38px',
              borderRadius: '10px',
              border: '1px solid #E5E0D8',
              fontSize: '13.5px',
              boxSizing: 'border-box',
              background: '#FAF7F2',
              color: '#1C1917',
            }}
          />
        </div>

        {/* Status Dropdown */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '13px', color: '#78716C', fontWeight: 500 }}>Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: '9px 14px',
              borderRadius: '10px',
              border: '1px solid #E5E0D8',
              background: '#FFFFFF',
              color: '#292524',
              fontSize: '13px',
              fontWeight: 500,
            }}
          >
            <option value="all">All Statuses</option>
            <option value="active">Active / Registered</option>
            <option value="evaluated">Evaluated</option>
            <option value="disqualified">Disqualified</option>
          </select>
        </div>

        {/* University Dropdown */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '13px', color: '#78716C', fontWeight: 500 }}>University:</span>
          <select
            value={universityFilter}
            onChange={(e) => setUniversityFilter(e.target.value)}
            style={{
              padding: '9px 14px',
              borderRadius: '10px',
              border: '1px solid #E5E0D8',
              background: '#FFFFFF',
              color: '#292524',
              fontSize: '13px',
              fontWeight: 500,
            }}
          >
            <option value="all">All Universities</option>
            <option value="SU">Swaminarayan University (SU)</option>
            <option value="Swarnim">Swarnim University</option>
          </select>
        </div>

        {/* Sort Dropdown */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '13px', color: '#78716C', fontWeight: 500 }}>Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'name' | 'desk' | 'score')}
            style={{
              padding: '9px 14px',
              borderRadius: '10px',
              border: '1px solid #E5E0D8',
              background: '#FFFFFF',
              color: '#292524',
              fontSize: '13px',
              fontWeight: 500,
            }}
          >
            <option value="name">Team Name</option>
            <option value="desk">Desk Number</option>
            <option value="score">Total Score</option>
          </select>
        </div>
      </div>

      {/* Teams Card Grid (Matching Screenshot 1) */}
      {loading ? (
        <div style={{ padding: '60px 0', textAlign: 'center', fontFamily: 'var(--font-mono)', color: '#78716C' }}>
          [SYNCHRONIZING REGISTERED TEAMS ROSTER...]
        </div>
      ) : filteredAndSortedTeams.length === 0 ? (
        <div style={{ padding: '40px', textAlign: 'center', color: '#78716C', background: '#FFFFFF', borderRadius: '16px', border: '1px solid #EAE5DC' }}>
          No teams found matching search criteria.
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '20px',
          }}
        >
          {filteredAndSortedTeams.map((team) => {
            const leader = team.members?.find((m) => m.role === 'LEADER') || team.members?.[0];
            const hasScore = (team.scores?.round1?.total || 0) > 0 || (team.scores?.round2?.total || 0) > 0 || (team.scores?.round3?.total || 0) > 0;
            const isEvaluated = hasScore && team.status === 'active';
            const isDisqualified = team.status === 'disqualified';

            return (
              <div
                key={team.teamId}
                style={{
                  background: '#FFFFFF',
                  borderRadius: '16px',
                  border: isDisqualified ? '1px solid #FCA5A5' : '1px solid #EAE5DC',
                  padding: '22px 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)',
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                  position: 'relative',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 6px 16px rgba(0, 0, 0, 0.05)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 6px rgba(0, 0, 0, 0.02)';
                }}
              >
                <div>
                  {/* Top Row: Team Name & Status Badge */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '8px' }}>
                    <h3
                      style={{
                        margin: 0,
                        fontSize: '17px',
                        fontWeight: 700,
                        color: isDisqualified ? '#991B1B' : '#1C1917',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                      title={team.teamName}
                    >
                      {team.teamName}
                    </h3>

                    {/* Status Pill */}
                    {isDisqualified ? (
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: '999px',
                          background: '#FEE2E2',
                          color: '#DC2626',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        Disqualified
                      </span>
                    ) : isEvaluated ? (
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: '999px',
                          background: '#E6F4EA',
                          color: '#137333',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        Evaluated
                      </span>
                    ) : (
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 600,
                          padding: '3px 8px',
                          borderRadius: '999px',
                          background: '#F3F4F6',
                          color: '#4B5563',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        Registered
                      </span>
                    )}
                  </div>

                  {/* University & Lead Row */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '14px', flexWrap: 'wrap' }}>
                    <div style={{ fontSize: '13px', color: '#78716C' }}>
                      Lead: <strong style={{ color: '#44403C' }}>{leader?.name || 'TBD'}</strong>
                    </div>
                    {team.university && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '10.5px',
                          fontWeight: 700,
                          padding: '2px 7px',
                          borderRadius: '4px',
                          background: team.university === 'Swarnim' ? '#EFF6FF' : '#FEF3C7',
                          color: team.university === 'Swarnim' ? '#1D4ED8' : '#B45309',
                          border: `1px solid ${team.university === 'Swarnim' ? '#BFDBFE' : '#FDE68A'}`,
                          fontFamily: 'var(--font-mono)',
                        }}
                        title={team.university === 'Swarnim' ? 'Swarnim University' : 'Swaminarayan University (SU)'}
                      >
                        {team.university === 'Swarnim' ? 'Swarnim Univ' : 'SU'}
                      </span>
                    )}
                  </div>

                  {/* Theme Chosen */}
                  <div style={{ marginBottom: '14px' }}>
                    <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#A8A29E', letterSpacing: '0.06em', marginBottom: '3px' }}>
                      THEME CHOSEN
                    </div>
                    <div
                      style={{
                        fontSize: '13.5px',
                        fontWeight: 600,
                        color: team.problemStatementId ? '#1C1917' : '#A8A29E',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                      title={team.problemStatementId || 'Awaiting Selection'}
                    >
                      {team.problemStatementId || 'Awaiting Selection'}
                    </div>
                  </div>

                  {/* Assigned Mentor */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#A8A29E', letterSpacing: '0.06em', marginBottom: '3px' }}>
                      ASSIGNED MENTOR
                    </div>
                    <div
                      style={{
                        fontSize: '13.5px',
                        fontWeight: 600,
                        color: team.assignedMentor?.name ? '#EA580C' : '#78716C',
                      }}
                    >
                      {team.assignedMentor?.name || 'Unassigned'}
                    </div>
                  </div>
                </div>

                {/* Bottom Footer: Registered Date & Action Icons */}
                <div
                  style={{
                    paddingTop: '14px',
                    borderTop: '1px solid #F5F2EB',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#8C827A' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                    <span>{team.deskNumber || 'Desk TBD'}</span>
                  </div>

                  {/* Action Icons (Eye & Disqualify / Trash) */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {/* View Details Eye Icon */}
                    <button
                      onClick={() => setViewingTeam(team)}
                      title="View Team Profile & Submissions"
                      style={{
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        color: '#78716C',
                        padding: '4px',
                        borderRadius: '6px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.15s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = '#1C1917';
                        e.currentTarget.style.background = '#FAF7F2';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = '#78716C';
                        e.currentTarget.style.background = 'transparent';
                      }}
                    >
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    </button>

                    {/* Disqualify / Restore Button */}
                    {isDisqualified ? (
                      <button
                        onClick={() => handleRestore(team.teamId)}
                        disabled={restoringTeamId === team.teamId}
                        title="Restore Team to Active"
                        style={{
                          background: '#ECFDF5',
                          border: '1px solid #A7F3D0',
                          borderRadius: '6px',
                          color: '#047857',
                          cursor: 'pointer',
                          padding: '3px 8px',
                          fontSize: '11px',
                          fontWeight: 700,
                        }}
                      >
                        {restoringTeamId === team.teamId ? '...' : 'Restore'}
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setDisqualifyTarget(team);
                          setDisqualifyReason('');
                        }}
                        title="Disqualify Team (Triggers Full-Screen SOS)"
                        style={{
                          background: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          color: '#DC2626',
                          padding: '4px',
                          borderRadius: '6px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'all 0.15s ease',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = '#FEE2E2';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'transparent';
                        }}
                      >
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                          <line x1="10" y1="11" x2="10" y2="17" />
                          <line x1="14" y1="11" x2="14" y2="17" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Disqualify Confirmation Modal (Crucial Feature) */}
      {disqualifyTarget && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.55)',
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
              padding: '28px',
              maxWidth: '480px',
              width: '100%',
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)',
              border: '1px solid #FCA5A5',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#FEE2E2', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#DC2626' }}>
                🚨
              </div>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#991B1B' }}>
                Disqualify Team
              </h3>
            </div>

            <p style={{ fontSize: '13px', color: '#57534E', lineHeight: 1.5, margin: '0 0 16px 0' }}>
              You are about to disqualify <strong>{disqualifyTarget.teamName}</strong> ({disqualifyTarget.teamId}).
              This will immediately trigger an unclosable <strong>Full-Screen SOS Lockout</strong> on their participant dashboard declaring they are disqualified.
            </p>

            <form onSubmit={handleDisqualifySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#991B1B', marginBottom: '6px' }}>
                  Mandatory Disqualification Reason
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="e.g., Severe Code Plagiarism detected in Round 2 git commits / Violation of Hackathon Code of Conduct Rule 4..."
                  value={disqualifyReason}
                  onChange={(e) => setDisqualifyReason(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #D6D3D1',
                    fontSize: '13px',
                    boxSizing: 'border-box',
                    fontFamily: 'inherit',
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button
                  type="button"
                  onClick={() => setDisqualifyTarget(null)}
                  style={{
                    padding: '10px 16px',
                    borderRadius: '8px',
                    border: '1px solid #D6D3D1',
                    background: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={disqualifying}
                  style={{
                    padding: '10px 20px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#DC2626',
                    color: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: disqualifying ? 'not-allowed' : 'pointer',
                    boxShadow: '0 2px 8px rgba(220, 38, 38, 0.3)',
                  }}
                >
                  {disqualifying ? 'Broadcasting SOS...' : 'Confirm Disqualification'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Team Modal */}
      {showAddModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.55)',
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
              background: '#FAF8F5',
              border: '1px solid #D8D2C4',
              borderRadius: '2px',
              padding: '28px',
              maxWidth: '600px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#1C1917', fontFamily: 'var(--font-mono)' }}>
                Onboard New Team
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#6D6964', padding: '4px', fontSize: '20px', lineHeight: 1 }}
              >
                ×
              </button>
            </div>

            {createdCredentials ? (
              <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: '2px', padding: '18px', marginBottom: '16px' }}>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#166534', marginBottom: '8px', fontFamily: 'var(--font-mono)' }}>
                  ✓ Team Registered Successfully
                </div>
                <div style={{ fontSize: '13px', color: '#166534', lineHeight: 1.6, fontFamily: 'var(--font-sans)' }}>
                  <div>Team ID: <strong style={{ fontFamily: 'var(--font-mono)' }}>{createdCredentials.teamId}</strong></div>
                  <div>Team Name: <strong>{createdCredentials.teamName}</strong></div>
                  <div>University: <strong>{createdCredentials.university === 'Swarnim' ? 'Swarnim University' : 'Swaminarayan University (SU)'}</strong></div>
                  <div>Initial Passcode: <strong style={{ color: '#D97706', fontFamily: 'var(--font-mono)' }}>{createdCredentials.passcode}</strong></div>
                </div>
                <div style={{ marginTop: '14px', display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(`Team ID: ${createdCredentials.teamId}\nPasscode: ${createdCredentials.passcode}`);
                      setActionSuccess('Credentials copied to clipboard.');
                    }}
                    style={{
                      padding: '8px 14px',
                      borderRadius: '2px',
                      border: '1px solid #86EFAC',
                      background: '#FFFFFF',
                      fontSize: '12px',
                      fontWeight: 600,
                      color: '#166534',
                      cursor: 'pointer',
                    }}
                  >
                    Copy Credentials
                  </button>
                  <button
                    onClick={() => {
                      setCreatedCredentials(null);
                      setShowAddModal(false);
                    }}
                    style={{
                      padding: '8px 14px',
                      borderRadius: '2px',
                      border: 'none',
                      background: '#16A34A',
                      fontSize: '12px',
                      fontWeight: 600,
                      color: '#FFFFFF',
                      cursor: 'pointer',
                    }}
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleAddTeamSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Team Name & University */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px', fontFamily: 'var(--font-sans)' }}>
                      Team Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., Neural Knights"
                      value={newTeamName}
                      onChange={(e) => setNewTeamName(e.target.value)}
                      className="spec-input"
                      style={{ width: '100%', fontSize: '13px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px', fontFamily: 'var(--font-sans)' }}>
                      University *
                    </label>
                    <select
                      required
                      value={newUniversity}
                      onChange={(e) => setNewUniversity(e.target.value)}
                      className="spec-input"
                      style={{ width: '100%', fontSize: '13px', background: '#FFFFFF' }}
                    >
                      <option value="">-- Select University / Institution * --</option>
                      <option value="SU">Swaminarayan University (SU)</option>
                      <option value="Swarnim">Swarnim University</option>
                    </select>
                  </div>
                </div>

                {/* 4-Member Roster */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {/* Member 1 - LEADER */}
                  <div style={{ borderTop: '1px solid #D8D2C4', paddingTop: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#D97706', letterSpacing: '0.06em', textTransform: 'uppercase', fontFamily: 'var(--font-sans)' }}>
                        Member 1
                      </span>
                      <span style={{ fontSize: '10px', fontWeight: 700, padding: '2px 6px', background: '#D97706', color: '#FFFFFF', borderRadius: '2px', fontFamily: 'var(--font-mono)' }}>
                        LEADER
                      </span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px', fontFamily: 'var(--font-sans)' }}>
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Full Name"
                          value={member1Name}
                          onChange={(e) => setMember1Name(e.target.value)}
                          className="spec-input"
                          style={{ width: '100%', fontSize: '13px' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px', fontFamily: 'var(--font-sans)' }}>
                          Email *
                        </label>
                        <input
                          type="email"
                          required
                          placeholder="leader@college.edu"
                          value={member1Email}
                          onChange={(e) => setMember1Email(e.target.value)}
                          className="spec-input"
                          style={{ width: '100%', fontSize: '13px' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px', fontFamily: 'var(--font-sans)' }}>
                          GitHub Username *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="githubusername"
                          value={member1Github}
                          onChange={(e) => setMember1Github(e.target.value)}
                          className="spec-input"
                          style={{ width: '100%', fontSize: '13px' }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Member 2 */}
                  <div style={{ borderTop: '1px solid #D8D2C4', paddingTop: '16px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', fontFamily: 'var(--font-sans)', marginBottom: '10px', display: 'block' }}>
                      Member 2
                    </span>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px', fontFamily: 'var(--font-sans)' }}>
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Full Name"
                          value={member2Name}
                          onChange={(e) => setMember2Name(e.target.value)}
                          className="spec-input"
                          style={{ width: '100%', fontSize: '13px' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px', fontFamily: 'var(--font-sans)' }}>
                          Email *
                        </label>
                        <input
                          type="email"
                          required
                          placeholder="member@college.edu"
                          value={member2Email}
                          onChange={(e) => setMember2Email(e.target.value)}
                          className="spec-input"
                          style={{ width: '100%', fontSize: '13px' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px', fontFamily: 'var(--font-sans)' }}>
                          GitHub Username *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="githubusername"
                          value={member2Github}
                          onChange={(e) => setMember2Github(e.target.value)}
                          className="spec-input"
                          style={{ width: '100%', fontSize: '13px' }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Member 3 */}
                  <div style={{ borderTop: '1px solid #D8D2C4', paddingTop: '16px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', fontFamily: 'var(--font-sans)', marginBottom: '10px', display: 'block' }}>
                      Member 3
                    </span>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px', fontFamily: 'var(--font-sans)' }}>
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Full Name"
                          value={member3Name}
                          onChange={(e) => setMember3Name(e.target.value)}
                          className="spec-input"
                          style={{ width: '100%', fontSize: '13px' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px', fontFamily: 'var(--font-sans)' }}>
                          Email *
                        </label>
                        <input
                          type="email"
                          required
                          placeholder="member@college.edu"
                          value={member3Email}
                          onChange={(e) => setMember3Email(e.target.value)}
                          className="spec-input"
                          style={{ width: '100%', fontSize: '13px' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px', fontFamily: 'var(--font-sans)' }}>
                          GitHub Username *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="githubusername"
                          value={member3Github}
                          onChange={(e) => setMember3Github(e.target.value)}
                          className="spec-input"
                          style={{ width: '100%', fontSize: '13px' }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Member 4 */}
                  <div style={{ borderTop: '1px solid #D8D2C4', paddingTop: '16px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', fontFamily: 'var(--font-sans)', marginBottom: '10px', display: 'block' }}>
                      Member 4
                    </span>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px', fontFamily: 'var(--font-sans)' }}>
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Full Name"
                          value={member4Name}
                          onChange={(e) => setMember4Name(e.target.value)}
                          className="spec-input"
                          style={{ width: '100%', fontSize: '13px' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px', fontFamily: 'var(--font-sans)' }}>
                          Email *
                        </label>
                        <input
                          type="email"
                          required
                          placeholder="member@college.edu"
                          value={member4Email}
                          onChange={(e) => setMember4Email(e.target.value)}
                          className="spec-input"
                          style={{ width: '100%', fontSize: '13px' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px', fontFamily: 'var(--font-sans)' }}>
                          GitHub Username *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="githubusername"
                          value={member4Github}
                          onChange={(e) => setMember4Github(e.target.value)}
                          className="spec-input"
                          style={{ width: '100%', fontSize: '13px' }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Composition Confirmation */}
                <div style={{ borderTop: '1px solid #D8D2C4', paddingTop: '16px' }}>
                  <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer', fontSize: '12px', color: '#44403C', lineHeight: 1.5 }}>
                    <input
                      type="checkbox"
                      required
                      checked={compositionConfirmed}
                      onChange={(e) => setCompositionConfirmed(e.target.checked)}
                      style={{ marginTop: '2px', width: '16px', height: '16px', accentColor: '#D97706', flexShrink: 0 }}
                    />
                    <span>
                      I confirm this team follows the <strong>3 boys + 1 girl</strong> composition rule (self-attested at onboarding).
                    </span>
                  </label>
                </div>

                {/* Desk Allocation & Passcode */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px', fontFamily: 'var(--font-sans)' }}>
                      Desk Allocation
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Desk 18 (Lab 02)"
                      value={newDeskNumber}
                      onChange={(e) => setNewDeskNumber(e.target.value)}
                      className="spec-input"
                      style={{ width: '100%', fontSize: '13px' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px', fontFamily: 'var(--font-sans)' }}>
                      Custom Passcode (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="Auto-generated if empty"
                      value={newPasscode}
                      onChange={(e) => setNewPasscode(e.target.value)}
                      className="spec-input"
                      style={{ width: '100%', fontSize: '13px' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    style={{
                      padding: '9px 16px',
                      borderRadius: '2px',
                      border: '1px solid #D8D2C4',
                      background: 'transparent',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#44403C',
                      cursor: 'pointer',
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creatingTeam}
                    style={{
                      padding: '9px 20px',
                      borderRadius: '2px',
                      border: 'none',
                      background: '#D97706',
                      color: '#FFFFFF',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: creatingTeam ? 'not-allowed' : 'pointer',
                      opacity: creatingTeam ? 0.6 : 1,
                    }}
                  >
                    {creatingTeam ? 'Registering...' : 'Register Team'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* View Team Details Modal */}
      {viewingTeam && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.55)',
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
              padding: '28px',
              maxWidth: '560px',
              width: '100%',
              border: '1px solid #EAE5DC',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: '#1C1917' }}>
                  {viewingTeam.teamName}
                </h3>
                <div style={{ fontSize: '12px', color: '#78716C', marginTop: '4px' }}>
                  {viewingTeam.teamId} • {viewingTeam.university === 'Swarnim' ? 'Swarnim University' : 'Swaminarayan University (SU)'} • Desk: {viewingTeam.deskNumber || 'Unassigned'} • Status: <strong>{viewingTeam.status}</strong>
                </div>
              </div>
              <button
                onClick={() => setViewingTeam(null)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#A8A29E', padding: '4px' }}
              >
                ✕
              </button>
            </div>

            {/* Team Members */}
            <div style={{ marginBottom: '16px' }}>
              <h4 style={{ margin: '0 0 8px 0', fontSize: '13px', color: '#44403C' }}>Roster Members ({viewingTeam.members?.length || 0})</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {(viewingTeam.members || []).map((m, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: '#FAF7F2', borderRadius: '8px', fontSize: '12.5px' }}>
                    <div>
                      <strong>{m.name}</strong> <span style={{ color: '#78716C' }}>({m.email})</span>
                    </div>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: m.role === 'LEADER' ? '#EA580C' : '#78716C' }}>
                      {m.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Deliverables */}
            <div style={{ marginBottom: '16px' }}>
              <h4 style={{ margin: '0 0 8px 0', fontSize: '13px', color: '#44403C' }}>Project Artifacts</h4>
              <div style={{ display: 'flex', gap: '10px', fontSize: '12.5px' }}>
                {viewingTeam.submission?.githubUrl ? (
                  <a href={viewingTeam.submission.githubUrl} target="_blank" rel="noreferrer" style={{ color: '#2563EB', textDecoration: 'none', fontWeight: 600 }}>
                    GitHub Repo ↗
                  </a>
                ) : (
                  <span style={{ color: '#A8A29E' }}>No GitHub</span>
                )}
                {viewingTeam.submission?.deployUrl && (
                  <a href={viewingTeam.submission.deployUrl} target="_blank" rel="noreferrer" style={{ color: '#16A34A', textDecoration: 'none', fontWeight: 600 }}>
                    Live Demo ↗
                  </a>
                )}
                {viewingTeam.submission?.figmaUrl && (
                  <a href={viewingTeam.submission.figmaUrl} target="_blank" rel="noreferrer" style={{ color: '#9333EA', textDecoration: 'none', fontWeight: 600 }}>
                    Figma Spec ↗
                  </a>
                )}
              </div>
            </div>

            {/* Scores */}
            <div>
              <h4 style={{ margin: '0 0 8px 0', fontSize: '13px', color: '#44403C' }}>Evaluated Checkpoints</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', textAlign: 'center', fontSize: '12px' }}>
                <div style={{ padding: '10px', background: '#FAF7F2', borderRadius: '8px' }}>
                  <div style={{ color: '#78716C' }}>Round 1</div>
                  <div style={{ fontSize: '16px', fontWeight: 700, color: '#1C1917', marginTop: '4px' }}>
                    {viewingTeam.scores?.round1?.total ?? 0}/100
                  </div>
                </div>
                <div style={{ padding: '10px', background: '#FAF7F2', borderRadius: '8px' }}>
                  <div style={{ color: '#78716C' }}>Round 2</div>
                  <div style={{ fontSize: '16px', fontWeight: 700, color: '#1C1917', marginTop: '4px' }}>
                    {viewingTeam.scores?.round2?.total ?? 0}/100
                  </div>
                </div>
                <div style={{ padding: '10px', background: '#FAF7F2', borderRadius: '8px' }}>
                  <div style={{ color: '#78716C' }}>Round 3</div>
                  <div style={{ fontSize: '16px', fontWeight: 700, color: '#1C1917', marginTop: '4px' }}>
                    {viewingTeam.scores?.round3?.total ?? 0}/100
                  </div>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setViewingTeam(null)}
                style={{ padding: '8px 18px', borderRadius: '8px', border: '1px solid #D6D3D1', background: '#FFFFFF', fontSize: '13px', cursor: 'pointer' }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
