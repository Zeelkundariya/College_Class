import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/adminApi';
import type { AdminMentor, AdminTeam } from '../../services/adminApi';

export const AdminMentors: React.FC = () => {
  const [mentors, setMentors] = useState<AdminMentor[]>([]);
  const [teams, setTeams] = useState<AdminTeam[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [actionSuccess, setActionSuccess] = useState<string>('');
  const [search, setSearch] = useState<string>('');
  const [trackFilter, setTrackFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'teams' | 'zone'>('name');

  // Bulk Assign Modal
  const [targetMentor, setTargetMentor] = useState<AdminMentor | null>(null);
  const [selectedTeamIds, setSelectedTeamIds] = useState<string[]>([]);
  const [assignReason, setAssignReason] = useState<string>('');
  const [assigning, setAssigning] = useState<boolean>(false);

  // Onboarding Modal (custom ID, custom password, avatar)
  const [showOnboardModal, setShowOnboardModal] = useState<boolean>(false);
  const [onboardMentorId, setOnboardMentorId] = useState<string>('');
  const [onboardName, setOnboardName] = useState<string>('');
  const [onboardEmail, setOnboardEmail] = useState<string>('');
  const [onboardPassword, setOnboardPassword] = useState<string>('');
  const [onboardAvatar, setOnboardAvatar] = useState<string>('');
  const [onboardTrack, setOnboardTrack] = useState<string>('UI Architecture & Frontend Systems');
  const [onboardUniversity, setOnboardUniversity] = useState<string>('');
  const [onboarding, setOnboarding] = useState<boolean>(false);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      const [mentorRes, teamRes] = await Promise.all([
        adminApi.getMentors(),
        adminApi.getTeams('active'),
      ]);
      setMentors(mentorRes.mentors);
      setTeams(teamRes.teams);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to fetch mentors and teams.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filter & sort mentors
  const filteredMentors = mentors
    .filter((m) => {
      const matchesSearch =
        !search ||
        m.name.toLowerCase().includes(search.toLowerCase()) ||
        m.email.toLowerCase().includes(search.toLowerCase()) ||
        m.mentorId.toLowerCase().includes(search.toLowerCase());
      const matchesTrack = trackFilter === 'all' || m.track === trackFilter;
      return matchesSearch && matchesTrack;
    })
    .sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'teams') return (b.teamCount || 0) - (a.teamCount || 0);
      if (sortBy === 'zone') return (a.zone || '').localeCompare(b.zone || '');
      return 0;
    });

  // Get unique tracks for filter dropdown
  const uniqueTracks = [...new Set(mentors.map((m) => m.track).filter(Boolean))];

  const openBulkAssignModal = (mentor: AdminMentor) => {
    setTargetMentor(mentor);
    setSelectedTeamIds(mentor.assignedTeams || []);
    setAssignReason('Floor load balancing');
  };

  const toggleTeamSelection = (teamId: string) => {
    setSelectedTeamIds((prev) =>
      prev.includes(teamId) ? prev.filter((id) => id !== teamId) : [...prev, teamId]
    );
  };

  const handleBulkAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetMentor) return;

    try {
      setAssigning(true);
      setError('');
      const res = await adminApi.bulkAssignMentor(
        targetMentor.mentorId,
        selectedTeamIds,
        assignReason.trim() || 'Manual mentor batch allocation'
      );
      setActionSuccess(res.message);
      setTargetMentor(null);
      setTimeout(() => setActionSuccess(''), 4000);
      loadData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to execute bulk allocation.');
    } finally {
      setAssigning(false);
    }
  };

  const handleOnboardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onboardMentorId.trim() || !onboardName.trim() || !onboardEmail.trim() || !onboardPassword.trim() || !onboardUniversity) {
      setError('Mentor ID, name, email, password, and university are all required.');
      return;
    }

    const cleanMentorId = onboardMentorId.trim().toUpperCase();

    try {
      setOnboarding(true);
      setError('');
      await adminApi.onboardMentor({
        mentorId: cleanMentorId,
        name: onboardName.trim(),
        email: onboardEmail.trim().toLowerCase(),
        password: onboardPassword.trim(),
        track: onboardTrack.trim(),
        university: onboardUniversity as 'SU' | 'Swarnim',
        avatar: onboardAvatar.trim() || undefined,
      });

      setShowOnboardModal(false);
      setOnboardMentorId('');
      setOnboardName('');
      setOnboardEmail('');
      setOnboardPassword('');
      setOnboardAvatar('');
      setOnboardTrack('UI Architecture & Frontend Systems');
      setOnboardUniversity('');
      setActionSuccess(`Mentor "${onboardName.trim()}" registered with ID ${cleanMentorId}.`);
      setTimeout(() => setActionSuccess(''), 4000);
      loadData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to onboard mentor.');
    } finally {
      setOnboarding(false);
    }
  };

  // Get initials for avatar
  const getInitials = (name: string) => {
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  // Generate deterministic color from name
  const getAvatarColor = (name: string) => {
    const colors = [
      { bg: '#ECFDF5', text: '#059669', border: '#A7F3D0' },
      { bg: '#EFF6FF', text: '#2563EB', border: '#BFDBFE' },
      { bg: '#FEF3C7', text: '#D97706', border: '#FDE68A' },
      { bg: '#FDF2F8', text: '#DB2777', border: '#FBCFE8' },
      { bg: '#F5F3FF', text: '#7C3AED', border: '#DDD6FE' },
      { bg: '#FFF7ED', text: '#EA580C', border: '#FED7AA' },
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return colors[Math.abs(hash) % colors.length];
  };

  return (
    <div style={{ paddingBottom: '80px' }}>
      {/* ─── Console Breadcrumb ─── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '13px',
          color: '#A8A29E',
          marginBottom: '6px',
        }}
      >
        <span>Console</span>
        <span style={{ color: '#D6D3D1' }}>›</span>
        <span style={{ color: '#1C1917', fontWeight: 600 }}>Mentors</span>
      </div>

      {/* ─── Page Header ─── */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '28px',
        }}
      >
        <div>
          <h1
            style={{
              fontSize: '26px',
              fontWeight: 700,
              color: '#1C1917',
              margin: '0 0 6px 0',
              letterSpacing: '-0.02em',
            }}
          >
            Mentor Management
          </h1>
          <p style={{ margin: 0, fontSize: '14px', color: '#78716C' }}>
            Manage all registered mentors, track assignments, and team allocations.
          </p>
        </div>

        <button
          onClick={() => setShowOnboardModal(true)}
          style={{
            padding: '10px 20px',
            borderRadius: '10px',
            border: 'none',
            background: '#059669',
            color: '#FFFFFF',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 2px 8px rgba(5, 150, 105, 0.25)',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#047857';
            e.currentTarget.style.transform = 'translateY(-1px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = '#059669';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Mentor
        </button>
      </div>

      {/* ─── Search & Filter Bar ─── */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: '14px',
          border: '1px solid #EAE5DC',
          padding: '14px 20px',
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          flexWrap: 'wrap',
        }}
      >
        {/* Search */}
        <div style={{ position: 'relative', flex: '1 1 280px', minWidth: '200px' }}>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#A8A29E"
            strokeWidth="2"
            style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search by mentor name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 12px 10px 38px',
              borderRadius: '8px',
              border: '1px solid #E7E5E4',
              fontSize: '13.5px',
              color: '#1C1917',
              background: '#FAFAF9',
              outline: 'none',
              boxSizing: 'border-box',
              transition: 'border-color 0.15s ease',
            }}
            onFocus={(e) => (e.currentTarget.style.borderColor = '#059669')}
            onBlur={(e) => (e.currentTarget.style.borderColor = '#E7E5E4')}
          />
        </div>

        {/* Track Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '13px', color: '#78716C', fontWeight: 500 }}>Track:</span>
          <select
            value={trackFilter}
            onChange={(e) => setTrackFilter(e.target.value)}
            style={{
              padding: '8px 12px',
              borderRadius: '8px',
              border: '1px solid #E7E5E4',
              fontSize: '13px',
              color: '#1C1917',
              background: '#FFFFFF',
              outline: 'none',
              cursor: 'pointer',
            }}
          >
            <option value="all">All Tracks</option>
            {uniqueTracks.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        {/* Sort */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '13px', color: '#78716C', fontWeight: 500 }}>Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'name' | 'teams' | 'zone')}
            style={{
              padding: '8px 12px',
              borderRadius: '8px',
              border: '1px solid #E7E5E4',
              fontSize: '13px',
              color: '#1C1917',
              background: '#FFFFFF',
              outline: 'none',
              cursor: 'pointer',
            }}
          >
            <option value="name">Name</option>
            <option value="teams">Team Count</option>
            <option value="zone">Zone</option>
          </select>
        </div>
      </div>

      {/* ─── Notifications ─── */}
      {actionSuccess && (
        <div
          style={{
            padding: '12px 16px',
            background: '#F0FDF4',
            borderLeft: '4px solid #16A34A',
            color: '#166534',
            fontSize: '13px',
            borderRadius: '6px',
            marginBottom: '20px',
          }}
        >
          ✓ {actionSuccess}
        </div>
      )}
      {error && (
        <div
          style={{
            padding: '12px 16px',
            background: '#FEF2F2',
            borderLeft: '4px solid #DC2626',
            color: '#991B1B',
            fontSize: '13px',
            borderRadius: '6px',
            marginBottom: '20px',
          }}
        >
          ✗ {error}
        </div>
      )}

      {/* ─── Mentor Card Grid ─── */}
      {loading ? (
        <div style={{ padding: '60px 0', textAlign: 'center', color: '#78716C', fontSize: '14px' }}>
          Loading mentor roster...
        </div>
      ) : filteredMentors.length === 0 ? (
        <div
          style={{
            padding: '50px 20px',
            textAlign: 'center',
            color: '#78716C',
            background: '#FFFFFF',
            borderRadius: '16px',
            border: '1px solid #EAE5DC',
            fontSize: '14px',
          }}
        >
          {mentors.length === 0
            ? 'No mentors registered yet. Click "Add Mentor" to onboard the first one.'
            : 'No mentors match your search or filter criteria.'}
        </div>
      ) : (
        <div
          className="mentor-card-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 270px), 1fr))',
            gap: '20px',
          }}
        >
          {filteredMentors.map((m) => {
            const count = m.teamCount || (m.assignedTeams?.length || 0);
            const isOver = count > 5;
            const avatarColor = getAvatarColor(m.name);
            const avatarSrc = m.avatar || m.avatarUrl;

            return (
              <div
                key={m.mentorId}
                className="mentor-card-item"
                style={{
                  background: '#FFFFFF',
                  borderRadius: '16px',
                  border: '1px solid #EAE5DC',
                  padding: '22px 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: '0 1px 4px rgba(0, 0, 0, 0.02)',
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                  cursor: 'default',
                  boxSizing: 'border-box',
                  overflow: 'hidden',
                  width: '100%',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 6px 16px rgba(0, 0, 0, 0.06)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 1px 4px rgba(0, 0, 0, 0.02)';
                }}
              >
                <div>
                  {/* Top Row: Avatar + Name + Status Badge */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: 1 }}>
                      {/* Avatar Circle */}
                      <div
                        style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: '50%',
                          background: avatarColor.bg,
                          border: `2px solid ${avatarColor.border}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '15px',
                          fontWeight: 700,
                          color: avatarColor.text,
                          flexShrink: 0,
                          overflow: 'hidden',
                        }}
                      >
                        {avatarSrc ? (
                          <img
                            src={avatarSrc}
                            alt={m.name}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            onError={(e) => {
                              (e.currentTarget as HTMLElement).style.display = 'none';
                              const parent = (e.currentTarget as HTMLElement).parentElement;
                              if (parent) {
                                parent.innerText = getInitials(m.name);
                              }
                            }}
                          />
                        ) : (
                          getInitials(m.name)
                        )}
                      </div>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div
                          style={{
                            fontSize: '15.5px',
                            fontWeight: 700,
                            color: '#1C1917',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                          title={m.name}
                        >
                          {m.name}
                        </div>
                        <div
                          style={{
                            fontSize: '12px',
                            color: '#A8A29E',
                            marginTop: '2px',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                          title={m.email}
                        >
                          {m.email}
                        </div>
                      </div>
                    </div>

                    {/* Capacity Badge */}
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        padding: '3px 8px',
                        borderRadius: '6px',
                        background: isOver ? '#FEE2E2' : count > 0 ? '#DCFCE7' : '#F5F5F4',
                        color: isOver ? '#DC2626' : count > 0 ? '#166534' : '#78716C',
                        whiteSpace: 'nowrap',
                        flexShrink: 0,
                      }}
                    >
                      {isOver ? 'High Load' : count > 0 ? 'Active' : 'Available'}
                    </span>
                  </div>

                  {/* Track & University */}
                  <div style={{ marginBottom: '10px' }}>
                    <div style={{ fontSize: '11px', fontWeight: 600, color: '#A8A29E', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '2px' }}>
                      Track & Institution
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#44403C', wordBreak: 'break-word', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                      <span>{m.track}</span>
                      {m.university && (
                        <span
                          style={{
                            fontSize: '10.5px',
                            fontWeight: 700,
                            padding: '1px 6px',
                            borderRadius: '4px',
                            background: m.university === 'Swarnim' ? '#EFF6FF' : '#FEF3C7',
                            color: m.university === 'Swarnim' ? '#1D4ED8' : '#B45309',
                            border: `1px solid ${m.university === 'Swarnim' ? '#BFDBFE' : '#FDE68A'}`,
                            fontFamily: 'var(--font-mono)',
                          }}
                          title={m.university === 'Swarnim' ? 'Swarnim University' : 'Swaminarayan University (SU)'}
                        >
                          {m.university === 'Swarnim' ? 'Swarnim Univ' : 'SU'}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Zone + Mentor ID row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px', gap: '8px', flexWrap: 'wrap' }}>
                    <div style={{ minWidth: '100px' }}>
                      <div style={{ fontSize: '11px', fontWeight: 600, color: '#A8A29E', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '2px' }}>
                        Zone
                      </div>
                      <div style={{ fontSize: '13px', color: '#57534E', wordBreak: 'break-word' }}>
                        {m.zone || 'Unassigned'}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontSize: '11px', fontWeight: 600, color: '#A8A29E', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '2px' }}>
                        Mentor ID
                      </div>
                      <div
                        style={{
                          fontSize: '12px',
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: '6px',
                          background: '#FAF7F2',
                          border: '1px solid #E5E0D8',
                          color: '#1C1917',
                          display: 'inline-block',
                          maxWidth: '120px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                        title={m.mentorId}
                      >
                        {m.mentorId}
                      </div>
                    </div>
                  </div>

                  {/* Assigned Teams */}
                  <div style={{ marginBottom: '14px' }}>
                    <div style={{ fontSize: '11px', fontWeight: 600, color: '#A8A29E', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>
                      Assigned Teams
                    </div>
                    {m.assignedTeams && m.assignedTeams.length > 0 ? (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                        {m.assignedTeams.slice(0, 4).map((tid) => (
                          <span
                            key={tid}
                            style={{
                              fontSize: '11px',
                              fontWeight: 600,
                              padding: '2px 6px',
                              borderRadius: '4px',
                              background: '#ECFDF5',
                              color: '#059669',
                            }}
                          >
                            {tid}
                          </span>
                        ))}
                        {m.assignedTeams.length > 4 && (
                          <span style={{ fontSize: '11px', color: '#A8A29E', fontWeight: 500, padding: '2px 4px' }}>
                            +{m.assignedTeams.length - 4} more
                          </span>
                        )}
                      </div>
                    ) : (
                      <div style={{ fontSize: '12px', color: '#A8A29E', fontStyle: 'italic' }}>
                        No teams assigned
                      </div>
                    )}
                  </div>

                  {/* Capacity Bar */}
                  <div style={{ marginBottom: '4px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '4px', flexWrap: 'wrap', gap: '4px' }}>
                      <span style={{ fontWeight: 600, color: isOver ? '#DC2626' : '#44403C' }}>
                        {count} / 5 Teams
                      </span>
                      <span style={{ color: '#A8A29E', fontWeight: 500 }}>
                        {Math.round((count / 5) * 100)}% Capacity
                      </span>
                    </div>
                    <div style={{ height: '4px', background: '#F5F5F4', borderRadius: '4px', overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${Math.min(100, Math.round((count / 5) * 100))}%`,
                          background: isOver ? '#DC2626' : count >= 4 ? '#D97706' : '#059669',
                          borderRadius: '4px',
                          transition: 'width 0.3s ease',
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* ─── Bottom Action Row ─── */}
                <div
                  style={{
                    paddingTop: '16px',
                    marginTop: '12px',
                    borderTop: '1px solid #F5F2EB',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: '8px',
                  }}
                >
                  <button
                    onClick={() => openBulkAssignModal(m)}
                    style={{
                      padding: '7px 14px',
                      borderRadius: '8px',
                      border: '1px solid #E7E5E4',
                      background: '#FFFFFF',
                      fontSize: '12px',
                      fontWeight: 600,
                      color: '#44403C',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#F5F5F4';
                      e.currentTarget.style.borderColor = '#D6D3D1';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = '#FFFFFF';
                      e.currentTarget.style.borderColor = '#E7E5E4';
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                    Manage Teams
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ═══ Bulk Assign Modal ═══ */}
      {targetMentor && (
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
            padding: '20px',
          }}
          onClick={(e) => { if (e.target === e.currentTarget) setTargetMentor(null); }}
        >
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #EAE5DC',
              maxWidth: '580px',
              width: '100%',
              padding: '28px',
              maxHeight: '85vh',
              overflowY: 'auto',
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
            }}
          >
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h3 style={{ margin: '0 0 4px 0', fontSize: '18px', fontWeight: 700, color: '#1C1917' }}>
                  Assign Teams to {targetMentor.name}
                </h3>
                <p style={{ margin: 0, fontSize: '13px', color: '#78716C' }}>
                  {targetMentor.university === 'Swarnim' ? '🏛️ Swarnim University' : '🏛️ Swaminarayan University (SU)'} • {targetMentor.track} • {targetMentor.zone || 'No zone'}
                </p>
              </div>
              <button
                onClick={() => setTargetMentor(null)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#A8A29E', padding: '4px', fontSize: '18px' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleBulkAssignSubmit}>
              {/* Team Checkboxes */}
              <div style={{ marginBottom: '18px' }}>
                <div style={{ fontSize: '12px', fontWeight: 600, color: '#78716C', marginBottom: '8px' }}>
                  Active Teams ({selectedTeamIds.length} selected)
                </div>
                <div
                  style={{
                    maxHeight: '240px',
                    overflowY: 'auto',
                    border: '1px solid #EAE5DC',
                    borderRadius: '10px',
                    padding: '4px',
                  }}
                >
                  {teams.length === 0 ? (
                    <div style={{ padding: '16px', textAlign: 'center', fontSize: '13px', color: '#A8A29E' }}>
                      No active teams enrolled.
                    </div>
                  ) : (
                    teams.map((t) => {
                      const isSelected = selectedTeamIds.includes(t.teamId);
                      return (
                        <label
                          key={t.teamId}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '8px 10px',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '13px',
                            background: isSelected ? '#F0FDF4' : 'transparent',
                            transition: 'background 0.1s ease',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleTeamSelection(t.teamId)}
                              style={{ accentColor: '#059669', width: '16px', height: '16px' }}
                            />
                            <span style={{ fontWeight: 600, color: '#1C1917' }}>{t.teamId}</span>
                            <span style={{ color: '#57534E' }}>{t.teamName}</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontSize: '11px', color: '#A8A29E' }}>
                              {t.deskNumber || 'No desk'}
                            </span>
                            {t.university && (
                              <span
                                style={{
                                  fontSize: '10px',
                                  fontWeight: 700,
                                  padding: '1px 5px',
                                  borderRadius: '3px',
                                  background: t.university === 'Swarnim' ? '#EFF6FF' : '#FEF3C7',
                                  color: t.university === 'Swarnim' ? '#1D4ED8' : '#B45309',
                                  border: `1px solid ${t.university === 'Swarnim' ? '#BFDBFE' : '#FDE68A'}`,
                                  fontFamily: 'var(--font-mono)',
                                }}
                              >
                                {t.university === 'Swarnim' ? 'Swarnim' : 'SU'}
                              </span>
                            )}
                          </div>
                        </label>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Reason Field */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#78716C', marginBottom: '4px' }}>
                  Reason (for audit log)
                </label>
                <input
                  type="text"
                  value={assignReason}
                  onChange={(e) => setAssignReason(e.target.value)}
                  placeholder="e.g. Floor load balancing"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #E7E5E4',
                    fontSize: '13px',
                    boxSizing: 'border-box',
                    outline: 'none',
                  }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = '#059669')}
                  onBlur={(e) => (e.currentTarget.style.borderColor = '#E7E5E4')}
                />
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setTargetMentor(null)}
                  style={{
                    padding: '9px 16px',
                    borderRadius: '8px',
                    border: '1px solid #D6D3D1',
                    background: '#FFFFFF',
                    fontSize: '13px',
                    cursor: 'pointer',
                    color: '#57534E',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={assigning}
                  style={{
                    padding: '9px 20px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#059669',
                    color: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: assigning ? 'not-allowed' : 'pointer',
                    boxShadow: '0 2px 8px rgba(5, 150, 105, 0.25)',
                  }}
                >
                  {assigning ? 'Allocating...' : 'Confirm Allocation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═══ Onboarding Modal (Simplified 3-Field) ═══ */}
      {showOnboardModal && (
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
            padding: '20px',
          }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowOnboardModal(false); }}
        >
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #EAE5DC',
              maxWidth: '460px',
              width: '100%',
              padding: '28px',
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
            }}
          >
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#1C1917' }}>
                Add New Mentor
              </h3>
              <button
                onClick={() => setShowOnboardModal(false)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#A8A29E', padding: '4px', fontSize: '18px' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleOnboardSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {/* Mentor ID */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#44403C', marginBottom: '4px' }}>
                  Mentor ID *
                </label>
                <input
                  type="text"
                  required
                  value={onboardMentorId}
                  onChange={(e) => setOnboardMentorId(e.target.value)}
                  placeholder="e.g. MNT-03 or DEVANG-01"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #E7E5E4',
                    fontSize: '13.5px',
                    boxSizing: 'border-box',
                    outline: 'none',
                    textTransform: 'uppercase',
                    fontFamily: 'var(--font-mono)',
                  }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = '#059669')}
                  onBlur={(e) => (e.currentTarget.style.borderColor = '#E7E5E4')}
                />
              </div>

              {/* Name */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#44403C', marginBottom: '4px' }}>
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={onboardName}
                  onChange={(e) => setOnboardName(e.target.value)}
                  placeholder="e.g. Prof. Devang Patel"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #E7E5E4',
                    fontSize: '13.5px',
                    boxSizing: 'border-box',
                    outline: 'none',
                  }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = '#059669')}
                  onBlur={(e) => (e.currentTarget.style.borderColor = '#E7E5E4')}
                />
              </div>

              {/* Email */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#44403C', marginBottom: '4px' }}>
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={onboardEmail}
                  onChange={(e) => setOnboardEmail(e.target.value)}
                  placeholder="mentor@codinggita.com"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #E7E5E4',
                    fontSize: '13.5px',
                    boxSizing: 'border-box',
                    outline: 'none',
                  }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = '#059669')}
                  onBlur={(e) => (e.currentTarget.style.borderColor = '#E7E5E4')}
                />
              </div>

              {/* Password */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#44403C', marginBottom: '4px' }}>
                  Password *
                </label>
                <input
                  type="password"
                  required
                  value={onboardPassword}
                  onChange={(e) => setOnboardPassword(e.target.value)}
                  placeholder="Set password for this mentor"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #E7E5E4',
                    fontSize: '13.5px',
                    boxSizing: 'border-box',
                    outline: 'none',
                  }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = '#059669')}
                  onBlur={(e) => (e.currentTarget.style.borderColor = '#E7E5E4')}
                />
              </div>

              {/* Track */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#44403C', marginBottom: '4px' }}>
                  Track
                </label>
                <select
                  value={onboardTrack}
                  onChange={(e) => setOnboardTrack(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #E7E5E4',
                    fontSize: '13.5px',
                    background: '#FFFFFF',
                    outline: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <option value="UI Architecture & Frontend Systems">UI Architecture & Frontend Systems</option>
                  <option value="Full-Stack Application & Cloud Logic">Full-Stack Application & Cloud Logic</option>
                  <option value="AI / ML Product Experience">AI / ML Product Experience</option>
                  <option value="Fintech & Decentralized Ledger">Fintech & Decentralized Ledger</option>
                </select>
              </div>

              {/* University */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#44403C', marginBottom: '4px' }}>
                  University / Institution *
                </label>
                <select
                  required
                  value={onboardUniversity}
                  onChange={(e) => setOnboardUniversity(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #E7E5E4',
                    fontSize: '13.5px',
                    background: '#FFFFFF',
                    outline: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <option value="">-- Select University / Institution * --</option>
                  <option value="SU">Swaminarayan University (SU)</option>
                  <option value="Swarnim">Swarnim University</option>
                </select>
              </div>

              {/* Avatar / Profile Image URL */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#44403C', marginBottom: '4px' }}>
                  Avatar / Profile Photo URL (Optional)
                </label>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input
                    type="url"
                    value={onboardAvatar}
                    onChange={(e) => setOnboardAvatar(e.target.value)}
                    placeholder="https://... (profile photo link or avatar URL)"
                    style={{
                      flex: 1,
                      padding: '10px 12px',
                      borderRadius: '8px',
                      border: '1px solid #E7E5E4',
                      fontSize: '13.5px',
                      boxSizing: 'border-box',
                      outline: 'none',
                    }}
                    onFocus={(e) => (e.currentTarget.style.borderColor = '#059669')}
                    onBlur={(e) => (e.currentTarget.style.borderColor = '#E7E5E4')}
                  />
                  {onboardAvatar && (
                    <img
                      src={onboardAvatar}
                      alt="Preview"
                      style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #059669', flexShrink: 0 }}
                      onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                    />
                  )}
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '4px' }}>
                <button
                  type="button"
                  onClick={() => setShowOnboardModal(false)}
                  style={{
                    padding: '9px 16px',
                    borderRadius: '8px',
                    border: '1px solid #D6D3D1',
                    background: '#FFFFFF',
                    fontSize: '13px',
                    cursor: 'pointer',
                    color: '#57534E',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={onboarding}
                  style={{
                    padding: '9px 20px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#059669',
                    color: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: onboarding ? 'not-allowed' : 'pointer',
                    boxShadow: '0 2px 8px rgba(5, 150, 105, 0.25)',
                  }}
                >
                  {onboarding ? 'Registering...' : 'Register Mentor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Responsive Styles for Mobile Viewports */}
      <style>{`
        @media (max-width: 640px) {
          .mentor-card-grid {
            grid-template-columns: 1fr !important;
            gap: 14px !important;
          }
          .mentor-card-item {
            padding: 16px 14px !important;
          }
        }
      `}</style>
    </div>
  );
};
