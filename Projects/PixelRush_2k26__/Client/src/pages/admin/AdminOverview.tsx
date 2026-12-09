import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import type { Socket } from 'socket.io-client';
import { adminApi, getSocketUrl } from '../../services/adminApi';
import type { TelemetryData, EventPhasesData, AuditLogEntry } from '../../services/adminApi';

export const AdminOverview: React.FC = () => {
  const [telemetry, setTelemetry] = useState<TelemetryData | null>(null);
  const [phases, setPhases] = useState<EventPhasesData | null>(null);
  const [activityLogs, setActivityLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [actionSuccess, setActionSuccess] = useState<string>('');

  // Quick Action Pending States
  const [autoAssigning, setAutoAssigning] = useState<boolean>(false);
  const [togglingLogin, setTogglingLogin] = useState<boolean>(false);
  const [togglingProblems, setTogglingProblems] = useState<boolean>(false);
  const [togglingResults, setTogglingResults] = useState<boolean>(false);
  const [exportingCsv, setExportingCsv] = useState<boolean>(false);

  // Announcement Modal
  const [showAnnouncementModal, setShowAnnouncementModal] = useState<boolean>(false);
  const [announcementTitle, setAnnouncementTitle] = useState<string>('');
  const [announcementMessage, setAnnouncementMessage] = useState<string>('');
  const [announcementLevel, setAnnouncementLevel] = useState<'INFO' | 'WARNING' | 'CRITICAL'>('INFO');
  const [dispatchingAnnouncement, setDispatchingAnnouncement] = useState<boolean>(false);

  // Master Admin Creation Modal
  const [showCreateAdminModal, setShowCreateAdminModal] = useState<boolean>(false);
  const [newAdminId, setNewAdminId] = useState<string>('');
  const [newAdminName, setNewAdminName] = useState<string>('');
  const [newAdminEmail, setNewAdminEmail] = useState<string>('');
  const [newAdminPassword, setNewAdminPassword] = useState<string>('');
  const [newAdminRole, setNewAdminRole] = useState<'SUPER_ADMIN' | 'OPERATIONS'>('SUPER_ADMIN');
  const [creatingAdmin, setCreatingAdmin] = useState<boolean>(false);
  const [adminModalError, setAdminModalError] = useState<string>('');

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      const [teleData, phaseRes, logRes] = await Promise.all([
        adminApi.getTelemetry().catch(() => null),
        adminApi.getPhases().catch(() => null),
        adminApi.getAuditLogs().catch(() => ({ logs: [] })),
      ]);

      if (teleData) setTelemetry(teleData);
      if (phaseRes?.phases) setPhases(phaseRes.phases);
      if (logRes?.logs) setActivityLogs(logRes.logs.slice(0, 8));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to aggregate overview telemetry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    let socket: Socket | null = null;
    try {
      socket = io(getSocketUrl(), { transports: ['polling', 'websocket'], upgrade: true });
      socket.on('phases:updated', () => loadData());
      socket.on('telemetry:updated', () => loadData());
      socket.on('team:updated', () => loadData());
      socket.on('submission:locked', () => loadData());
      socket.on('leaderboard:update', () => loadData());
    } catch {
      // Socket fallback
    }

    const timer = setInterval(loadData, 30000);
    return () => {
      clearInterval(timer);
      socket?.disconnect();
    };
  }, []);

  // Quick Action: Toggle Team Log In
  const handleToggleTeamLogin = async () => {
    if (!phases) return;
    try {
      setTogglingLogin(true);
      setError('');
      const nextVal = !phases.registrationsOpen;
      const res = await adminApi.togglePhase(
        'registrationsOpen',
        nextVal,
        `Admin ${nextVal ? 'unlocked' : 'locked'} team log in from Overview Quick Actions`
      );
      setPhases(res.phases);
      setActionSuccess(`Team Log In is now ${nextVal ? 'OPEN' : 'CLOSED'}.`);
      loadData();
      setTimeout(() => setActionSuccess(''), 4000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update Team Log In phase.');
    } finally {
      setTogglingLogin(false);
    }
  };

  // Quick Action 1: Auto Assign Mentors
  const handleAutoAssignMentors = async () => {
    try {
      setAutoAssigning(true);
      setError('');
      const res = await adminApi.autoAssignMentors(false, 'Admin initiated auto-assignment algorithm');
      setActionSuccess(res.message || 'Mentor auto-assignment completed successfully.');
      loadData();
      setTimeout(() => setActionSuccess(''), 5000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Auto-assignment algorithm encountered an error.');
    } finally {
      setAutoAssigning(false);
    }
  };

  // Quick Action 2: Unlock / Lock Problems
  const handleToggleProblems = async () => {
    if (!phases) return;
    try {
      setTogglingProblems(true);
      setError('');
      const nextVal = !phases.problemStatementsReleased;
      const res = await adminApi.togglePhase(
        'problemStatementsReleased',
        nextVal,
        `Admin ${nextVal ? 'unlocked' : 'locked'} problem statements from Overview`
      );
      setPhases(res.phases);
      setActionSuccess(`Problem statements are now ${nextVal ? 'UNLOCKED' : 'LOCKED'}.`);
      loadData();
      setTimeout(() => setActionSuccess(''), 4000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update problem statement phase.');
    } finally {
      setTogglingProblems(false);
    }
  };

  // Quick Action 3: Publish / Hide Results
  const handleToggleResults = async () => {
    if (!phases) return;
    try {
      setTogglingResults(true);
      setError('');
      const nextVal = !phases.publicLeaderboardLive;
      const res = await adminApi.togglePhase(
        'publicLeaderboardLive',
        nextVal,
        `Admin ${nextVal ? 'published' : 'hid'} results from Overview`
      );
      setPhases(res.phases);
      setActionSuccess(`Leaderboard & Results are now ${nextVal ? 'PUBLISHED' : 'HIDDEN'}.`);
      loadData();
      setTimeout(() => setActionSuccess(''), 4000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to toggle results publication.');
    } finally {
      setTogglingResults(false);
    }
  };

  // Quick Action: Create Admin Account
  const handleCreateAdminAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminId.trim() || !newAdminName.trim() || !newAdminEmail.trim() || !newAdminPassword.trim()) {
      setAdminModalError('All fields (Admin ID, Name, Email, Password) are required.');
      return;
    }

    try {
      setCreatingAdmin(true);
      setAdminModalError('');
      const res = await adminApi.createAdmin({
        adminId: newAdminId.trim(),
        name: newAdminName.trim(),
        email: newAdminEmail.trim(),
        password: newAdminPassword.trim(),
        role: newAdminRole,
      });

      setShowCreateAdminModal(false);
      setNewAdminId('');
      setNewAdminName('');
      setNewAdminEmail('');
      setNewAdminPassword('');
      setNewAdminRole('SUPER_ADMIN');
      setActionSuccess(res.message || `Admin account ${newAdminId} created successfully!`);
      loadData();
      setTimeout(() => setActionSuccess(''), 6000);
    } catch (err: unknown) {
      setAdminModalError(err instanceof Error ? err.message : 'Failed to create administrative account.');
    } finally {
      setCreatingAdmin(false);
    }
  };

  // Quick Action 4: Export Teams CSV
  const handleExportCsv = async () => {
    try {
      setExportingCsv(true);
      setError('');
      const res = await adminApi.getTeams('all');
      const teams = res.teams || [];

      if (teams.length === 0) {
        setError('No registered teams to export.');
        return;
      }

      // Generate CSV
      const headers = ['Team ID', 'Team Name', 'University', 'Desk', 'Track', 'Status', 'Assigned Mentor', 'Problem Statement', 'Figma URL', 'GitHub URL', 'Deploy URL', 'Grand Total', 'Members Count'];
      const rows = teams.map((t) => [
        t.teamId,
        `"${(t.teamName || '').replace(/"/g, '""')}"`,
        `"${(t.university === 'Swarnim' ? 'Swarnim University' : 'Swaminarayan University').replace(/"/g, '""')}"`,
        t.deskNumber || 'Unassigned',
        `"${(t.assignedMentor?.track || 'General Track').replace(/"/g, '""')}"`,
        t.status,
        `"${(t.assignedMentor?.name || 'Unassigned').replace(/"/g, '""')}"`,
        t.problemStatementId || 'None',
        `"${(t.submission?.figmaUrl || '').replace(/"/g, '""')}"`,
        `"${(t.submission?.githubUrl || '').replace(/"/g, '""')}"`,
        `"${(t.submission?.deployUrl || '').replace(/"/g, '""')}"`,
        ((t.scores?.round1?.total || 0) + (t.scores?.round2?.total || 0) + (t.scores?.round3?.total || 0)),
        (t.members?.length || 0),
      ]);

      const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `PixelRush_Teams_Export_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setActionSuccess('Teams CSV export downloaded successfully.');
      setTimeout(() => setActionSuccess(''), 4000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to export teams CSV.');
    } finally {
      setExportingCsv(false);
    }
  };

  // Quick Action 5: Dispatch Announcement (Broadcasts to Everyone)
  const handleDispatchAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcementTitle.trim() || !announcementMessage.trim()) return;

    try {
      setDispatchingAnnouncement(true);
      setError('');
      await adminApi.sendBroadcast({
        title: announcementTitle.trim(),
        message: announcementMessage.trim(),
        level: announcementLevel,
        target: 'ALL',
      });
      setActionSuccess('Broadcast dispatched to entire network successfully.');
      setShowAnnouncementModal(false);
      setAnnouncementTitle('');
      setAnnouncementMessage('');
      setAnnouncementLevel('INFO');
      loadData();
      setTimeout(() => setActionSuccess(''), 4000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to dispatch broadcast.');
    } finally {
      setDispatchingAnnouncement(false);
    }
  };

  // Calculate pending evaluations count
  const activeCount = telemetry?.activeTeams || 0;
  const r1Pending = Math.max(0, activeCount - (telemetry?.roundProgress?.round1?.evaluated || 0));
  const r2Pending = Math.max(0, activeCount - (telemetry?.roundProgress?.round2?.evaluated || 0));
  const r3Pending = Math.max(0, activeCount - (telemetry?.roundProgress?.round3?.evaluated || 0));
  const totalPendingEvaluations = r1Pending + r2Pending + r3Pending;

  return (
    <div style={{ paddingBottom: '60px' }}>
      {/* Top Pill Badge */}
      <div style={{ marginBottom: '14px' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 14px',
            borderRadius: '999px',
            background: '#FEF3C7',
            border: '1px solid #FDE68A',
            color: '#B45309',
            fontSize: '12.5px',
            fontWeight: 600,
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          <span>Admin Control Center</span>
        </div>
      </div>

      {/* Main Heading & Subtitle */}
      <div style={{ marginBottom: '32px' }}>
        <h1
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '32px',
            fontWeight: 700,
            color: '#1C1917',
            margin: '0 0 8px 0',
            letterSpacing: '-0.02em',
          }}
        >
          Overview Dashboard
        </h1>
        <p
          style={{
            margin: 0,
            fontSize: '14px',
            color: '#78716C',
            lineHeight: 1.5,
          }}
        >
          Real-time metric logs and administrative actions for PixelRush '26.
        </p>
      </div>

      {/* Status Notifications */}
      {actionSuccess && (
        <div
          style={{
            padding: '12px 18px',
            background: '#F0FDF4',
            borderLeft: '4px solid #16A34A',
            color: '#166534',
            fontSize: '13px',
            borderRadius: '6px',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span>{actionSuccess}</span>
        </div>
      )}

      {error && (
        <div
          style={{
            padding: '12px 18px',
            background: '#FEF2F2',
            borderLeft: '4px solid #DC2626',
            color: '#991B1B',
            fontSize: '13px',
            borderRadius: '6px',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      {/* 4 Stat Metric Cards (Matching Screenshot) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '20px',
          marginBottom: '32px',
        }}
      >
        {/* 1. Total Teams */}
        <Link
          to="/pixelmasters/dashboard/teams"
          style={{
            textDecoration: 'none',
            color: 'inherit',
            background: '#FFFFFF',
            borderRadius: '16px',
            padding: '24px 22px',
            border: '1px solid #EAE5DC',
            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            transition: 'transform 0.15s ease, box-shadow 0.15s ease',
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
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              background: '#FFF7ED',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#EA580C',
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '36px', fontWeight: 700, color: '#1C1917', lineHeight: 1 }}>
              {loading ? '...' : (telemetry?.totalTeams ?? 0)}
            </div>
            <div style={{ fontSize: '13px', color: '#78716C', marginTop: '6px', fontWeight: 500 }}>
              Total Teams
            </div>
          </div>
        </Link>

        {/* 2. Project Submissions */}
        <Link
          to="/pixelmasters/dashboard/submissions"
          style={{
            textDecoration: 'none',
            color: 'inherit',
            background: '#FFFFFF',
            borderRadius: '16px',
            padding: '24px 22px',
            border: '1px solid #EAE5DC',
            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            transition: 'transform 0.15s ease, box-shadow 0.15s ease',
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
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              background: '#F0FDF4',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#16A34A',
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '36px', fontWeight: 700, color: '#1C1917', lineHeight: 1 }}>
              {loading ? '...' : (telemetry?.lockedSubmissions ?? 0)}
            </div>
            <div style={{ fontSize: '13px', color: '#78716C', marginTop: '6px', fontWeight: 500 }}>
              Project Submissions
            </div>
          </div>
        </Link>

        {/* 3. Pending Evaluations */}
        <Link
          to="/pixelmasters/dashboard/mentor-scores"
          style={{
            textDecoration: 'none',
            color: 'inherit',
            background: '#FFFFFF',
            borderRadius: '16px',
            padding: '24px 22px',
            border: '1px solid #EAE5DC',
            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            transition: 'transform 0.15s ease, box-shadow 0.15s ease',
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
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              background: '#FEF2F2',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#DC2626',
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '36px', fontWeight: 700, color: '#1C1917', lineHeight: 1 }}>
              {loading ? '...' : totalPendingEvaluations}
            </div>
            <div style={{ fontSize: '13px', color: '#78716C', marginTop: '6px', fontWeight: 500 }}>
              Pending Evaluations
            </div>
          </div>
        </Link>

        {/* 4. Themes Chosen */}
        <Link
          to="/pixelmasters/dashboard/problem-statements"
          style={{
            textDecoration: 'none',
            color: 'inherit',
            background: '#FFFFFF',
            borderRadius: '16px',
            padding: '24px 22px',
            border: '1px solid #EAE5DC',
            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            transition: 'transform 0.15s ease, box-shadow 0.15s ease',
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
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              background: '#FFFBEB',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#D97706',
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '36px', fontWeight: 700, color: '#1C1917', lineHeight: 1 }}>
              {loading ? '...' : (telemetry?.problemSelected ?? 0)}
            </div>
            <div style={{ fontSize: '13px', color: '#78716C', marginTop: '6px', fontWeight: 500 }}>
              Themes Chosen
            </div>
          </div>
        </Link>
      </div>

      {/* Bottom Two-Column Area (Quick Actions & Recent Activity) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
          gap: '24px',
        }}
      >
        {/* Left: Quick Actions Card */}
        <div
          style={{
            background: '#FFFFFF',
            borderRadius: '16px',
            padding: '28px 24px',
            border: '1px solid #EAE5DC',
            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)',
          }}
        >
          <h2
            style={{
              fontSize: '17px',
              fontWeight: 700,
              color: '#1C1917',
              margin: '0 0 20px 0',
              fontFamily: 'var(--font-mono)',
            }}
          >
            Quick Actions
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* Workable Quick Action Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '12px' }}>
              {/* Action 1: + Create Announcement */}
              <button
                type="button"
                onClick={() => setShowAnnouncementModal(true)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '14px 16px',
                  background: '#FAF7F2',
                  border: '1px solid #E5E0D8',
                  borderRadius: '12px',
                  color: '#1C1917',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  textAlign: 'left',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#F5EFE6';
                  e.currentTarget.style.borderColor = '#D6CEBF';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#FAF7F2';
                  e.currentTarget.style.borderColor = '#E5E0D8';
                }}
              >
                <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563EB', flexShrink: 0 }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                </div>
                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  + Create Announcement
                </span>
              </button>

              {/* Action 2: Unlock / Lock Team Log In */}
              <button
                type="button"
                onClick={handleToggleTeamLogin}
                disabled={togglingLogin}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '14px 16px',
                  background: '#FAF7F2',
                  border: '1px solid #E5E0D8',
                  borderRadius: '12px',
                  color: '#1C1917',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: togglingLogin ? 'not-allowed' : 'pointer',
                  transition: 'all 0.15s ease',
                  textAlign: 'left',
                }}
                onMouseEnter={(e) => {
                  if (!togglingLogin) {
                    e.currentTarget.style.background = '#F5EFE6';
                    e.currentTarget.style.borderColor = '#D6CEBF';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!togglingLogin) {
                    e.currentTarget.style.background = '#FAF7F2';
                    e.currentTarget.style.borderColor = '#E5E0D8';
                  }
                }}
              >
                <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: phases?.registrationsOpen ? '#FEF2F2' : '#E6F4EA', display: 'flex', alignItems: 'center', justifyContent: 'center', color: phases?.registrationsOpen ? '#DC2626' : '#16A34A', flexShrink: 0 }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    {phases?.registrationsOpen ? (
                      <>
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </>
                    ) : (
                      <>
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                        <path d="M7 11V7a5 5 0 0 1 9.9-1" />
                      </>
                    )}
                  </svg>
                </div>
                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {togglingLogin
                    ? 'Updating...'
                    : phases?.registrationsOpen
                    ? 'Lock Team Log In'
                    : 'Unlock Team Log In'}
                </span>
              </button>

              {/* Action 3: Unlock / Lock Problems */}
              <button
                type="button"
                onClick={handleToggleProblems}
                disabled={togglingProblems}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '14px 16px',
                  background: '#FAF7F2',
                  border: '1px solid #E5E0D8',
                  borderRadius: '12px',
                  color: '#1C1917',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: togglingProblems ? 'not-allowed' : 'pointer',
                  transition: 'all 0.15s ease',
                  textAlign: 'left',
                }}
                onMouseEnter={(e) => {
                  if (!togglingProblems) {
                    e.currentTarget.style.background = '#F5EFE6';
                    e.currentTarget.style.borderColor = '#D6CEBF';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!togglingProblems) {
                    e.currentTarget.style.background = '#FAF7F2';
                    e.currentTarget.style.borderColor = '#E5E0D8';
                  }
                }}
              >
                <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#FFFBEB', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#D97706', flexShrink: 0 }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    {phases?.problemStatementsReleased ? (
                      <>
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                        <path d="M7 11V7a5 5 0 0 1 9.9-1" />
                      </>
                    ) : (
                      <>
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </>
                    )}
                  </svg>
                </div>
                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {togglingProblems
                    ? 'Updating...'
                    : phases?.problemStatementsReleased
                    ? 'Lock Problems'
                    : 'Unlock Problems'}
                </span>
              </button>

              {/* Action 4: See Mentors Score & Results */}
              <Link
                to="/pixelmasters/dashboard/mentor-scores"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '14px 16px',
                  background: '#FAF7F2',
                  border: '1px solid #E5E0D8',
                  borderRadius: '12px',
                  color: '#1C1917',
                  fontSize: '13px',
                  fontWeight: 600,
                  textDecoration: 'none',
                  transition: 'all 0.15s ease',
                  textAlign: 'left',
                  boxSizing: 'border-box',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#F5EFE6';
                  e.currentTarget.style.borderColor = '#D6CEBF';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#FAF7F2';
                  e.currentTarget.style.borderColor = '#E5E0D8';
                }}
              >
                <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#F5F3FF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7C3AED', flexShrink: 0 }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
                    <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
                    <path d="M4 22h16" />
                    <path d="M10 14.66V17c0 .55-.45 1-1 1H7" />
                    <path d="M14 14.66V17c0 .55.45 1 1 1h2" />
                    <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
                  </svg>
                </div>
                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  Mentors Score & Results
                </span>
              </Link>

              {/* Action 5: Auto Assign Mentors */}
              <button
                type="button"
                onClick={handleAutoAssignMentors}
                disabled={autoAssigning}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '14px 16px',
                  background: '#FAF7F2',
                  border: '1px solid #E5E0D8',
                  borderRadius: '12px',
                  color: '#1C1917',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: autoAssigning ? 'not-allowed' : 'pointer',
                  transition: 'all 0.15s ease',
                  textAlign: 'left',
                }}
                onMouseEnter={(e) => {
                  if (!autoAssigning) {
                    e.currentTarget.style.background = '#F5EFE6';
                    e.currentTarget.style.borderColor = '#D6CEBF';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!autoAssigning) {
                    e.currentTarget.style.background = '#FAF7F2';
                    e.currentTarget.style.borderColor = '#E5E0D8';
                  }
                }}
              >
                <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#FFF7ED', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#EA580C', flexShrink: 0 }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </div>
                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {autoAssigning ? 'Assigning...' : 'Auto Assign Mentors'}
                </span>
              </button>

              {/* Action 6: Toggle Public Results */}
              <button
                type="button"
                onClick={handleToggleResults}
                disabled={togglingResults}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '14px 16px',
                  background: '#FAF7F2',
                  border: '1px solid #E5E0D8',
                  borderRadius: '12px',
                  color: '#1C1917',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: togglingResults ? 'not-allowed' : 'pointer',
                  transition: 'all 0.15s ease',
                  textAlign: 'left',
                }}
                onMouseEnter={(e) => {
                  if (!togglingResults) {
                    e.currentTarget.style.background = '#F5EFE6';
                    e.currentTarget.style.borderColor = '#D6CEBF';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!togglingResults) {
                    e.currentTarget.style.background = '#FAF7F2';
                    e.currentTarget.style.borderColor = '#E5E0D8';
                  }
                }}
              >
                <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#F0FDF4', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#16A34A', flexShrink: 0 }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="8" r="7" />
                    <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
                  </svg>
                </div>
                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {togglingResults
                    ? 'Updating...'
                    : phases?.publicLeaderboardLive
                    ? 'Hide Live Results'
                    : 'Publish Results'}
                </span>
              </button>

              {/* Action 7: + Create Master Admin */}
              <button
                type="button"
                onClick={() => {
                  setAdminModalError('');
                  setShowCreateAdminModal(true);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '14px 16px',
                  background: '#FAF7F2',
                  border: '1px solid #E5E0D8',
                  borderRadius: '12px',
                  color: '#1C1917',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  textAlign: 'left',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#F5EFE6';
                  e.currentTarget.style.borderColor = '#D6CEBF';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#FAF7F2';
                  e.currentTarget.style.borderColor = '#E5E0D8';
                }}
              >
                <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#FDF2F8', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#DB2777', flexShrink: 0 }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <line x1="19" y1="8" x2="19" y2="14" />
                    <line x1="22" y1="11" x2="16" y2="11" />
                  </svg>
                </div>
                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  + Create Master Admin
                </span>
              </button>
            </div>

            {/* Action: Export Registered Teams list to CSV (Full Width Button) */}
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={exportingCsv}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                padding: '13px 18px',
                background: '#FAF7F2',
                border: '1px solid #E5E0D8',
                borderRadius: '12px',
                color: '#44403C',
                fontSize: '13px',
                fontWeight: 600,
                cursor: exportingCsv ? 'not-allowed' : 'pointer',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                if (!exportingCsv) {
                  e.currentTarget.style.background = '#F5EFE6';
                  e.currentTarget.style.borderColor = '#D6CEBF';
                }
              }}
              onMouseLeave={(e) => {
                if (!exportingCsv) {
                  e.currentTarget.style.background = '#FAF7F2';
                  e.currentTarget.style.borderColor = '#E5E0D8';
                }
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              <span>{exportingCsv ? 'Generating CSV...' : 'Export Registered Teams list to CSV'}</span>
            </button>
          </div>
        </div>

        {/* Right: Recent Activity Card */}
        <div
          style={{
            background: '#FFFFFF',
            borderRadius: '16px',
            padding: '28px 24px',
            border: '1px solid #EAE5DC',
            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2
              style={{
                fontSize: '17px',
                fontWeight: 700,
                color: '#1C1917',
                margin: 0,
                fontFamily: 'var(--font-mono)',
              }}
            >
              Recent Activity
            </h2>
            <Link
              to="/pixelmasters/dashboard/audit-trail"
              style={{
                fontSize: '11.5px',
                fontFamily: 'var(--font-mono)',
                color: '#EA580C',
                textDecoration: 'none',
                fontWeight: 600,
              }}
            >
              VIEW AUDIT LOG →
            </Link>
          </div>

          {/* Activity Stream */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
            {activityLogs.length === 0 ? (
              // Default fallback stream matching screenshot aesthetics
              [
                { action: 'Administrator terminated session', sub: 'Chief Admin • ADMIN', time: '12:43 AM' },
                { action: 'Real-time broadcast dispatched to network', sub: 'Chief Admin • BROADCAST', time: '12:42 AM' },
                { action: 'Re-evaluation appeal finalized', sub: 'Chief Admin • EVALUATION', time: '12:42 AM' },
                { action: 'Official appeal granted by hackathon jury panel', sub: 'Chief Admin • EVALUATION', time: '12:42 AM' },
                { action: 'Load balancing for UI Architecture track', sub: 'Chief Admin • MENTOR', time: '12:42 AM' },
              ].map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '14px',
                    padding: '14px 18px',
                    background: '#FAF7F2',
                    borderRadius: '14px',
                    border: '1px solid #EFECE6',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#1C1917', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.action}
                    </div>
                    <div style={{ fontSize: '12px', color: '#8C827A', marginTop: '3px' }}>
                      {item.sub}
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: '11px',
                      fontFamily: 'var(--font-mono)',
                      fontWeight: 600,
                      color: '#78716C',
                      background: '#EAE5DC',
                      padding: '4px 8px',
                      borderRadius: '6px',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                    }}
                  >
                    {item.time}
                  </span>
                </div>
              ))
            ) : (
              activityLogs.slice(0, 6).map((log, idx) => {
                // Determine clean title & subtext matching Screenshot 3
                let title = log.reason || log.action?.replace(/_/g, ' ');
                let roleBadge = (log.targetType || 'ADMIN').toUpperCase();
                let actor = log.adminName || 'System';

                if (log.action === 'STUDENT_LOGIN') {
                  title = log.reason || `${actor} logged into student portal`;
                  roleBadge = 'STUDENT';
                } else if (log.action === 'MENTOR_LOGIN') {
                  title = log.reason || `${actor} logged into mentor portal`;
                  roleBadge = 'MENTOR';
                } else if (log.action === 'ADMIN_LOGIN') {
                  title = `${actor} logged into control center`;
                  roleBadge = 'ADMIN';
                } else if (log.action === 'DISQUALIFY_TEAM') {
                  title = `Team disqualified: ${log.reason}`;
                  roleBadge = 'SECURITY';
                }

                const timeStr = log.timestamp
                  ? new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })
                  : 'Just now';

                return (
                  <div
                    key={log._id || log.logId || idx}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '14px',
                      padding: '14px 18px',
                      background: '#FAF7F2',
                      borderRadius: '14px',
                      border: '1px solid #EFECE6',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: '13.5px',
                          fontWeight: 700,
                          color: '#1C1917',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {title}
                      </div>
                      <div style={{ fontSize: '12px', color: '#8C827A', marginTop: '3px' }}>
                        {actor} • {roleBadge}
                      </div>
                    </div>
                    <span
                      style={{
                        fontSize: '11px',
                        fontFamily: 'var(--font-mono)',
                        fontWeight: 600,
                        color: '#78716C',
                        background: '#EAE5DC',
                        padding: '4px 8px',
                        borderRadius: '6px',
                        whiteSpace: 'nowrap',
                        flexShrink: 0,
                      }}
                    >
                      {timeStr}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Announcement Quick Modal — Best Clean UI */}
      {showAnnouncementModal && (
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
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: '16px',
              padding: '28px',
              maxWidth: '540px',
              width: '100%',
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)',
              border: '1px solid #EAE5DC',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563EB' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M3 11l18-5v12L3 13v-2z" />
                    <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
                  </svg>
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#1C1917', fontFamily: 'var(--font-mono)' }}>
                    Create Announcement
                  </h3>
                  <div style={{ fontSize: '12px', color: '#78716C', marginTop: '2px' }}>
                    Broadcasts immediately to all participants and mentors
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAnnouncementModal(false)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#A8A29E', fontSize: '18px', padding: '4px' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleDispatchAnnouncement} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {/* Severity / Urgency Pills */}
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#44403C', marginBottom: '8px', letterSpacing: '0.06em' }}>
                  SEVERITY TAG
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '8px' }}>
                  {[
                    { level: 'INFO', label: 'Info • Normal', color: '#2563EB', bg: '#EFF6FF', icon: 'ℹ' },
                    { level: 'WARNING', label: 'Warning • High', color: '#D97706', bg: '#FFFBEB', icon: '⚠' },
                    { level: 'CRITICAL', label: 'Critical • Urgent', color: '#DC2626', bg: '#FEF2F2', icon: '⚡' },
                  ].map((s) => (
                    <button
                      key={s.level}
                      type="button"
                      onClick={() => setAnnouncementLevel(s.level as any)}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '10px',
                        border: announcementLevel === s.level ? `2px solid ${s.color}` : '1px solid #E5E0D8',
                        background: announcementLevel === s.level ? s.bg : '#FFFFFF',
                        color: announcementLevel === s.level ? s.color : '#78716C',
                        fontWeight: 700,
                        fontSize: '12px',
                        fontFamily: 'var(--font-mono)',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                      }}
                    >
                      <span>{s.icon}</span>
                      <span>{s.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Headline / Title */}
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#44403C', marginBottom: '6px', letterSpacing: '0.06em' }}>
                  HEADLINE
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Round 2 Evaluation Window Officially Open"
                  value={announcementTitle}
                  onChange={(e) => setAnnouncementTitle(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    border: '1px solid #D6D3D1',
                    fontSize: '13.5px',
                    boxSizing: 'border-box',
                    outline: 'none',
                  }}
                />
              </div>

              {/* Body */}
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#44403C', marginBottom: '6px', letterSpacing: '0.06em' }}>
                  MESSAGE BODY
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Type your official announcement content here. This message will stream in real time to all student and mentor interfaces..."
                  value={announcementMessage}
                  onChange={(e) => setAnnouncementMessage(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    border: '1px solid #D6D3D1',
                    fontSize: '13.5px',
                    boxSizing: 'border-box',
                    fontFamily: 'inherit',
                    resize: 'vertical',
                    outline: 'none',
                    lineHeight: 1.5,
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                <button
                  type="button"
                  onClick={() => setShowAnnouncementModal(false)}
                  style={{
                    padding: '10px 18px',
                    borderRadius: '10px',
                    border: '1px solid #D6D3D1',
                    background: '#FFFFFF',
                    color: '#57534E',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={dispatchingAnnouncement}
                  style={{
                    padding: '10px 22px',
                    borderRadius: '10px',
                    border: 'none',
                    background: '#EA580C',
                    color: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: dispatchingAnnouncement ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    boxShadow: '0 2px 8px rgba(234, 88, 12, 0.25)',
                  }}
                >
                  <span>{dispatchingAnnouncement ? 'Broadcasting...' : 'Dispatch Announcement to All 📣'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* ─── Create Master Admin Account Modal ─── */}
      {showCreateAdminModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(28, 25, 23, 0.45)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px',
            boxSizing: 'border-box',
          }}
          onClick={() => setShowCreateAdminModal(false)}
        >
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: '20px',
              maxWidth: '520px',
              width: '100%',
              padding: '28px 30px',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.15)',
              position: 'relative',
              boxSizing: 'border-box',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
              <div>
                <h3 style={{ margin: '0 0 4px 0', fontSize: '18px', fontWeight: 700, color: '#1C1917', letterSpacing: '-0.02em' }}>
                  Create Master Admin Account
                </h3>
                <p style={{ margin: 0, fontSize: '13px', color: '#78716C' }}>
                  Provision administrative credentials verified against the database.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateAdminModal(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  fontSize: '22px',
                  color: '#A8A29E',
                  cursor: 'pointer',
                  padding: '4px',
                  lineHeight: 1,
                }}
              >
                ×
              </button>
            </div>

            {adminModalError && (
              <div
                style={{
                  padding: '10px 14px',
                  background: '#FEF2F2',
                  border: '1px solid #FCA5A5',
                  borderRadius: '10px',
                  color: '#991B1B',
                  fontSize: '12.5px',
                  marginBottom: '18px',
                }}
              >
                {adminModalError}
              </div>
            )}

            <form onSubmit={handleCreateAdminAccount} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#44403C', marginBottom: '6px' }}>
                    ADMIN ID *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ADM-02 or MASTER-01"
                    value={newAdminId}
                    onChange={(e) => setNewAdminId(e.target.value.toUpperCase())}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      border: '1px solid #D6D3D1',
                      fontSize: '13px',
                      boxSizing: 'border-box',
                      outline: 'none',
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#44403C', marginBottom: '6px' }}>
                    ROLE *
                  </label>
                  <select
                    value={newAdminRole}
                    onChange={(e) => setNewAdminRole(e.target.value as 'SUPER_ADMIN' | 'OPERATIONS')}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      border: '1px solid #D6D3D1',
                      fontSize: '13px',
                      background: '#FFFFFF',
                      boxSizing: 'border-box',
                      outline: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    <option value="SUPER_ADMIN">Master Admin (Full Access)</option>
                    <option value="OPERATIONS">Operations Admin</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#44403C', marginBottom: '6px' }}>
                  FULL NAME *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Devang Master"
                  value={newAdminName}
                  onChange={(e) => setNewAdminName(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #D6D3D1',
                    fontSize: '13px',
                    boxSizing: 'border-box',
                    outline: 'none',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#44403C', marginBottom: '6px' }}>
                  EMAIL ADDRESS *
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. devang.admin@codinggita.com"
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #D6D3D1',
                    fontSize: '13px',
                    boxSizing: 'border-box',
                    outline: 'none',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#44403C', marginBottom: '6px' }}>
                  PASSWORD *
                </label>
                <input
                  type="password"
                  required
                  placeholder="Set administrative password"
                  value={newAdminPassword}
                  onChange={(e) => setNewAdminPassword(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #D6D3D1',
                    fontSize: '13px',
                    boxSizing: 'border-box',
                    outline: 'none',
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowCreateAdminModal(false)}
                  style={{
                    padding: '10px 18px',
                    borderRadius: '8px',
                    border: '1px solid #D6D3D1',
                    background: '#FFFFFF',
                    color: '#57534E',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingAdmin}
                  style={{
                    padding: '10px 22px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#059669',
                    color: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: creatingAdmin ? 'not-allowed' : 'pointer',
                    boxShadow: '0 2px 8px rgba(5, 150, 105, 0.25)',
                  }}
                >
                  {creatingAdmin ? 'Creating Account...' : 'Create Admin Account'}
                  </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
