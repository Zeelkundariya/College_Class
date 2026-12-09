import React, { useState, useEffect } from 'react';
import { Link, useNavigate, Navigate, useSearchParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import type { Socket } from 'socket.io-client';
import {
  isHijackUnlocked,
  setHijackUnlocked,
} from '../../components/admin/HijackUnlockModal';
import { adminApi, getSocketUrl } from '../../services/adminApi';
import type { TelemetryData, EventPhasesData, AuditLogEntry, AdminTeam } from '../../services/adminApi';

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

export const AdminHijacking: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const getInitialTab = (): 'OVERVIEW' | 'CONTROL_CENTER' | 'SCORE_OVERRIDES' | 'TEAMS_CONTROL' | 'AUDIT_LOGS' => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'control-center') return 'CONTROL_CENTER';
    if (tabParam === 'mentor-scores') return 'SCORE_OVERRIDES';
    if (tabParam === 'teams') return 'TEAMS_CONTROL';
    if (tabParam === 'audit-logs') return 'AUDIT_LOGS';
    return 'OVERVIEW';
  };

  const [unlocked, setUnlocked] = useState<boolean>(() => isHijackUnlocked());
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'CONTROL_CENTER' | 'SCORE_OVERRIDES' | 'TEAMS_CONTROL' | 'AUDIT_LOGS'>(getInitialTab);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'control-center') setActiveTab('CONTROL_CENTER');
    else if (tabParam === 'mentor-scores') setActiveTab('SCORE_OVERRIDES');
    else if (tabParam === 'teams') setActiveTab('TEAMS_CONTROL');
    else if (tabParam === 'audit-logs') setActiveTab('AUDIT_LOGS');
    else if (tabParam === 'overview' || !tabParam) setActiveTab('OVERVIEW');
  }, [searchParams]);

  const switchTab = (tab: 'OVERVIEW' | 'CONTROL_CENTER' | 'SCORE_OVERRIDES' | 'TEAMS_CONTROL' | 'AUDIT_LOGS') => {
    setActiveTab(tab);
    const param =
      tab === 'CONTROL_CENTER'
        ? 'control-center'
        : tab === 'SCORE_OVERRIDES'
        ? 'mentor-scores'
        : tab === 'TEAMS_CONTROL'
        ? 'teams'
        : tab === 'AUDIT_LOGS'
        ? 'audit-logs'
        : 'overview';
    setSearchParams({ tab: param });
  };

  // Full Dashboard States
  const [telemetry, setTelemetry] = useState<TelemetryData | null>(null);
  const [phases, setPhases] = useState<EventPhasesData | null>(null);
  const [activityLogs, setActivityLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [actionSuccess, setActionSuccess] = useState<string>('');

  // Teams & Disqualification Nexus States (Exclusive to Hijacking)
  const [teams, setTeams] = useState<AdminTeam[]>([]);
  const [teamsLoading, setTeamsLoading] = useState<boolean>(false);
  const [teamSearch, setTeamSearch] = useState<string>('');
  const [teamStatusFilter, setTeamStatusFilter] = useState<string>('all');
  const [teamUniFilter, setTeamUniFilter] = useState<string>('all');
  const [teamSortBy, setTeamSortBy] = useState<'name' | 'desk' | 'score'>('name');

  // Disqualify Modal (Executive capability strictly in Hijacking)
  const [disqualifyTarget, setDisqualifyTarget] = useState<AdminTeam | null>(null);
  const [disqualifyReason, setDisqualifyReason] = useState<string>('');
  const [disqualifying, setDisqualifying] = useState<boolean>(false);
  const [restoringTeamId, setRestoringTeamId] = useState<string | null>(null);

  // View Team Details Drawer / Modal
  const [viewingTeam, setViewingTeam] = useState<AdminTeam | null>(null);

  // Add Team Modal
  const [showAddTeamModal, setShowAddTeamModal] = useState<boolean>(false);
  const [newTeamName, setNewTeamName] = useState<string>('');
  const [newUniversity, setNewUniversity] = useState<string>('');
  const [newDeskNumber, setNewDeskNumber] = useState<string>('');
  const [newPasscode, setNewPasscode] = useState<string>('');
  const [member1Name, setMember1Name] = useState<string>('');
  const [member1Email, setMember1Email] = useState<string>('');
  const [member1Github, setMember1Github] = useState<string>('');
  const [creatingTeam, setCreatingTeam] = useState<boolean>(false);
  const [createdCredentials, setCreatedCredentials] = useState<{ teamId: string; teamName: string; university: string; passcode: string } | null>(null);

  // Mentor Scores & Overrides Specific States (Exclusive to Hijacking)
  const [evaluations, setEvaluations] = useState<TeamEvaluationRow[]>([]);
  const [evalLoading, setEvalLoading] = useState<boolean>(false);
  const [evalSearch, setEvalSearch] = useState<string>('');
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

  // Control Center Specific States & Modals
  const [pendingToggle, setPendingToggle] = useState<{
    key: string;
    label: string;
    currentValue: boolean;
    newValue: boolean;
  } | null>(null);
  const [toggleReason, setToggleReason] = useState<string>('');
  const [processingToggle, setProcessingToggle] = useState<boolean>(false);
  const [deadlineInput, setSubmissionDeadlineInput] = useState<string>('');
  const [countdownInput, setCountdownInput] = useState<string>('');
  const [updatingDates, setUpdatingDates] = useState<boolean>(false);

  // Audit Trail Specific States
  const [fullAuditLogs, setFullAuditLogs] = useState<AuditLogEntry[]>([]);
  const [auditLoading, setAuditLoading] = useState<boolean>(false);
  const [actionFilter, setActionFilter] = useState<string>('');
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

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
      if (phaseRes?.phases) {
        setPhases(phaseRes.phases);
        if (phaseRes.phases.submissionDeadline) {
          setSubmissionDeadlineInput(new Date(phaseRes.phases.submissionDeadline).toISOString().slice(0, 16));
        }
        if (phaseRes.phases.countdownTarget) {
          setCountdownInput(new Date(phaseRes.phases.countdownTarget).toISOString().slice(0, 16));
        }
      }
      if (logRes?.logs) setActivityLogs(logRes.logs.slice(0, 8));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to aggregate overview telemetry.');
    } finally {
      setLoading(false);
    }
  };

  const loadFullAuditLogs = async () => {
    try {
      setAuditLoading(true);
      setError('');
      const res = await adminApi.getAuditLogs(actionFilter || undefined);
      setFullAuditLogs(res.logs || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to fetch operational audit logs.');
    } finally {
      setAuditLoading(false);
    }
  };

  useEffect(() => {
    // If route is loaded directly without being unlocked, immediately exit to /pixelmasters/dashboard
    if (!isHijackUnlocked()) {
      navigate('/pixelmasters/dashboard', { replace: true });
      return;
    }

    setUnlocked(true);

    // Auto-Lock and kick out to /pixelmasters/dashboard immediately when user switches tab or leaves window
    const handleImmediateLockAndExit = () => {
      setHijackUnlocked(false);
      setUnlocked(false);
      navigate('/pixelmasters/dashboard', { replace: true });
    };

    const handleVisibilityChange = () => {
      if (document.hidden || document.visibilityState === 'hidden') {
        handleImmediateLockAndExit();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handleImmediateLockAndExit);
    window.addEventListener('beforeunload', handleImmediateLockAndExit);

    // Clean up event listeners on unmount
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handleImmediateLockAndExit);
      window.removeEventListener('beforeunload', handleImmediateLockAndExit);
    };
  }, [navigate]);

  useEffect(() => {
    if (!unlocked) return;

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
      socket.on('team:updated', () => {
        loadData();
        loadTeamsData();
      });
      socket.on('team:created', () => {
        loadData();
        loadTeamsData();
      });
      socket.on('team:disqualified', () => {
        loadData();
        loadTeamsData();
      });
      socket.on('team:restored', () => {
        loadData();
        loadTeamsData();
      });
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
  }, [unlocked]);

  const loadTeamsData = async () => {
    try {
      setTeamsLoading(true);
      setError('');
      const res = await adminApi.getTeams();
      setTeams(res.teams || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load teams data.');
    } finally {
      setTeamsLoading(false);
    }
  };

  const handleDisqualifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disqualifyTarget || !disqualifyReason.trim()) return;

    try {
      setDisqualifying(true);
      setError('');
      const res = await adminApi.disqualifyTeam(disqualifyTarget.teamId, disqualifyReason.trim());
      setActionSuccess(res.message || `Team ${disqualifyTarget.teamName} (${disqualifyTarget.teamId}) has been DISQUALIFIED. Emergency Lockout Broadcasted.`);
      setDisqualifyTarget(null);
      setDisqualifyReason('');
      loadTeamsData();
      loadData();
      setTimeout(() => setActionSuccess(''), 5000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to disqualify team');
    } finally {
      setDisqualifying(false);
    }
  };

  const handleRestore = async (teamId: string) => {
    try {
      setRestoringTeamId(teamId);
      setError('');
      const res = await adminApi.restoreTeam(teamId);
      setActionSuccess(res.message || `Team ${teamId} has been restored to active status.`);
      loadTeamsData();
      loadData();
      setTimeout(() => setActionSuccess(''), 4000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to restore team');
    } finally {
      setRestoringTeamId(null);
    }
  };

  const handleAddTeamSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName.trim() || !newUniversity) {
      setError('Team name and university are required');
      return;
    }
    if (!member1Name.trim() || !member1Email.trim()) {
      setError('Team leader name and email are required');
      return;
    }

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
        passcode: res.passcode || newPasscode || 'Default Set',
      });
      setActionSuccess(`Team ${res.team.teamName} created successfully.`);
      loadTeamsData();
      loadData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create team');
    } finally {
      setCreatingTeam(false);
    }
  };

  const loadEvaluationsData = async () => {
    try {
      setEvalLoading(true);
      setError('');
      const res = await adminApi.getEvaluationOverview();
      setEvaluations((res.evaluations || []) as TeamEvaluationRow[]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load team evaluations for override.');
    } finally {
      setEvalLoading(false);
    }
  };

  useEffect(() => {
    if (unlocked && activeTab === 'AUDIT_LOGS') {
      loadFullAuditLogs();
    }
    if (unlocked && activeTab === 'SCORE_OVERRIDES') {
      loadEvaluationsData();
    }
    if (unlocked && activeTab === 'TEAMS_CONTROL') {
      loadTeamsData();
    }
  }, [unlocked, activeTab, actionFilter]);

  // Unlock Round Handler (Exclusive to Hijacking)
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
      loadEvaluationsData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to unlock evaluation round.');
    } finally {
      setUnlocking(false);
    }
  };

  // Open Override Modal (Exclusive to Hijacking)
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

  // Override Score Handler (Exclusive to Hijacking)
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
      loadEvaluationsData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to override evaluation score.');
    } finally {
      setOverriding(false);
    }
  };

  // Open Feedback Modal (Exclusive to Hijacking)
  const openFeedbackModal = (teamId: string, roundKey: string, teamName: string, initialNotes: string = '') => {
    setFeedbackTarget({ teamId, roundKey, teamName });
    setEditingFeedbackText(initialNotes || '');
    setFeedbackReason('Administrative feedback revision and refinement from Hijacking');
  };

  // Feedback Submit Handler (Exclusive to Hijacking)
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
        reason: feedbackReason.trim() || 'Admin feedback update from Hijacking',
      });
      setActionSuccess(res.message);
      setFeedbackTarget(null);
      setEditingFeedbackText('');
      setFeedbackReason('');
      setTimeout(() => setActionSuccess(''), 4000);
      loadEvaluationsData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update feedback.');
    } finally {
      setSavingFeedback(false);
    }
  };

  // Control Center Phase Switch Click Handler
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
      executeToggle(config.key, desiredValue, 'Standard phase toggle from Hijacking Control Center');
    }
  };

  // Control Center Phase Switch Execution
  const executeToggle = async (key: string, value: boolean, reason: string) => {
    try {
      setProcessingToggle(true);
      setError('');
      const res = await adminApi.togglePhase(key, value, reason);
      setPhases(res.phases);
      setActionSuccess(res.message);
      setPendingToggle(null);
      loadData();
      setTimeout(() => setActionSuccess(''), 4000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update phase.');
    } finally {
      setProcessingToggle(false);
    }
  };

  // Control Center Save Schedule Deadlines
  const handleSaveDates = async () => {
    try {
      setUpdatingDates(true);
      setError('');
      const res = await adminApi.updateCountdown({
        submissionDeadline: deadlineInput ? new Date(deadlineInput).toISOString() : undefined,
        countdownTarget: countdownInput ? new Date(countdownInput).toISOString() : undefined,
        reason: 'Administrator updated schedule deadlines from Hijacking Control Center',
      });
      setPhases(res.phases);
      setActionSuccess('Event deadlines updated successfully.');
      loadData();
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
        `Admin ${nextVal ? 'unlocked' : 'locked'} team log in from Hijacking Overview`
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
      const res = await adminApi.autoAssignMentors(false, 'Admin initiated auto-assignment algorithm from Hijacking');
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
        `Admin ${nextVal ? 'unlocked' : 'locked'} problem statements from Hijacking Overview`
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
        `Admin ${nextVal ? 'published' : 'hid'} results from Hijacking Overview`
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

  // Quick Action 5: Dispatch Announcement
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

  // If locked, immediately redirect to safe dashboard
  if (!unlocked) {
    return <Navigate to="/pixelmasters/dashboard" replace />;
  }

  // ==========================================
  // VIEW 2: FULL HIJACKING DASHBOARD & AUDIT LOGS
  // ==========================================
  return (
    <div style={{ paddingBottom: '60px' }}>
      {/* Top Header with Tab Switcher */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          marginBottom: '28px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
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
            <span>Admin Control Center // Hijacking Mode</span>
          </div>
        </div>

        {/* View Switcher Tabs (Dashboard vs Control Center vs Audit Logs) */}
        <div
          style={{
            display: 'flex',
            background: '#EAE5DC',
            padding: '4px',
            borderRadius: '12px',
            gap: '4px',
          }}
        >
          <button
            type="button"
            onClick={() => switchTab('OVERVIEW')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'OVERVIEW' ? '#FFFFFF' : 'transparent',
              color: activeTab === 'OVERVIEW' ? '#1C1917' : '#78716C',
              fontWeight: 700,
              fontSize: '12.5px',
              fontFamily: 'var(--font-mono)',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              boxShadow: activeTab === 'OVERVIEW' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
            }}
          >
            📊 Overview Dashboard
          </button>

          <button
            type="button"
            onClick={() => switchTab('CONTROL_CENTER')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'CONTROL_CENTER' ? '#FFFFFF' : 'transparent',
              color: activeTab === 'CONTROL_CENTER' ? '#EA580C' : '#78716C',
              fontWeight: 700,
              fontSize: '12.5px',
              fontFamily: 'var(--font-mono)',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              boxShadow: activeTab === 'CONTROL_CENTER' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
            }}
          >
            🎛️ Control Center & Phase Gates
          </button>

          <button
            type="button"
            onClick={() => switchTab('SCORE_OVERRIDES')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'SCORE_OVERRIDES' ? '#FFFFFF' : 'transparent',
              color: activeTab === 'SCORE_OVERRIDES' ? '#EA580C' : '#78716C',
              fontWeight: 700,
              fontSize: '12.5px',
              fontFamily: 'var(--font-mono)',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              boxShadow: activeTab === 'SCORE_OVERRIDES' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
            }}
          >
            🎯 Mentor Scores & Overrides
          </button>

          <button
            type="button"
            onClick={() => switchTab('TEAMS_CONTROL')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'TEAMS_CONTROL' ? '#FFFFFF' : 'transparent',
              color: activeTab === 'TEAMS_CONTROL' ? '#EA580C' : '#78716C',
              fontWeight: 700,
              fontSize: '12.5px',
              fontFamily: 'var(--font-mono)',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              boxShadow: activeTab === 'TEAMS_CONTROL' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
            }}
          >
            👥 Teams & Disqualification
          </button>

          <button
            type="button"
            onClick={() => switchTab('AUDIT_LOGS')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'AUDIT_LOGS' ? '#FFFFFF' : 'transparent',
              color: activeTab === 'AUDIT_LOGS' ? '#EA580C' : '#78716C',
              fontWeight: 700,
              fontSize: '12.5px',
              fontFamily: 'var(--font-mono)',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              boxShadow: activeTab === 'AUDIT_LOGS' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
            }}
          >
            📜 Audit Logs & Event Trail
          </button>
        </div>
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

      {/* TAB 1: OVERVIEW DASHBOARD */}
      {activeTab === 'OVERVIEW' && (
        <>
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

          {/* 4 Stat Metric Cards */}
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
            <div
              onClick={() => switchTab('SCORE_OVERRIDES')}
              style={{
                background: '#FFFFFF',
                borderRadius: '16px',
                padding: '24px 22px',
                border: '1px solid #EAE5DC',
                boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)',
                display: 'flex',
                flexDirection: 'column',
                gap: '18px',
                transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                cursor: 'pointer',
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
                <div style={{ fontSize: '13px', color: '#78716C', marginTop: '6px', fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>Pending Evaluations</span>
                  <span style={{ fontSize: '11px', color: '#EA580C', fontWeight: 600 }}>Open Matrix →</span>
                </div>
              </div>
            </div>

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

                {/* Action: Export Registered Teams list to CSV */}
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

            {/* Right: Recent Activity Card with Exclusive Hijack Audit Log Access */}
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
                <button
                  type="button"
                  onClick={() => setActiveTab('AUDIT_LOGS')}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    fontSize: '11.5px',
                    fontFamily: 'var(--font-mono)',
                    color: '#EA580C',
                    cursor: 'pointer',
                    fontWeight: 700,
                    padding: 0,
                  }}
                >
                  VIEW AUDIT LOG →
                </button>
              </div>

              {/* Activity Stream */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
                {activityLogs.length === 0 ? (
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
        </>
      )}

      {/* TAB: CONTROL CENTER & PHASE GATES (ONLY IN HIJACKING) */}
      {activeTab === 'CONTROL_CENTER' && (
        <div style={{ animation: 'fadeIn 0.2s ease-out' }}>
          {/* Header */}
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
              Hackathon Control Center & Phase Gates
            </h1>
            <p style={{ margin: 0, fontSize: '14px', color: '#78716C' }}>
              Manually control each phase of the hackathon event. Changes sync instantly to all student and mentor dashboards.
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

          {/* Phase Switches 3-Column Card Grid */}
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

                    {/* Card Bottom: Two-Button Segmented Switch */}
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
        </div>
      )}

      {/* TAB: MENTOR SCORES & EVALUATION OVERRIDES (EXCLUSIVE TO HIJACKING) */}
      {activeTab === 'SCORE_OVERRIDES' && (
        <div style={{ animation: 'fadeIn 0.2s ease-out' }}>
          {/* Header */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#DC2626', letterSpacing: '0.08em', marginBottom: '6px' }}>
              RESTRICTED EXECUTIVE OVERRIDES // JURY & SCORE CONTROL
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <h1 style={{ fontFamily: 'var(--font-mono)', fontSize: '28px', fontWeight: 700, color: '#1C1917', margin: 0, letterSpacing: '-0.02em' }}>
                  Mentor Scores & Evaluation Overrides
                </h1>
                <p style={{ margin: '6px 0 0 0', fontSize: '13.5px', color: '#78716C' }}>
                  Override rubric scores, unlock evaluated rounds for mentor edits, and modify feedback commentary across all teams.
                </p>
              </div>

              <button
                onClick={loadEvaluationsData}
                disabled={evalLoading}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  border: '1px solid #E5E0D8',
                  background: '#FFFFFF',
                  color: '#44403C',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: evalLoading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <span>{evalLoading ? 'SYNCING...' : 'Refresh Evaluations ⟳'}</span>
              </button>
            </div>
          </div>

          {/* Filter Bar */}
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: '16px',
              padding: '16px 20px',
              border: '1px solid #EAE5DC',
              marginBottom: '28px',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '16px',
              alignItems: 'center',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.02)',
            }}
          >
            {/* Search */}
            <div style={{ flex: '1 1 240px', minWidth: '220px' }}>
              <input
                type="text"
                placeholder="Search by team name, ID, or desk..."
                value={evalSearch}
                onChange={(e) => setEvalSearch(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid #E5E0D8',
                  fontSize: '13px',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            {/* Mentor Filter */}
            <div style={{ flex: '0 0 auto' }}>
              <select
                value={mentorFilter}
                onChange={(e) => setMentorFilter(e.target.value)}
                style={{
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid #E5E0D8',
                  fontSize: '13px',
                  background: '#FFFFFF',
                  color: '#44403C',
                  outline: 'none',
                  cursor: 'pointer',
                }}
              >
                <option value="all">All Mentors</option>
                {Array.from(new Set(evaluations.map((e) => e.assignedMentor?.name).filter(Boolean))).map((mName) => (
                  <option key={mName as string} value={mName as string}>
                    {mName as string}
                  </option>
                ))}
              </select>
            </div>

            {/* Round Filter */}
            <div style={{ flex: '0 0 auto' }}>
              <select
                value={roundFilter}
                onChange={(e) => setRoundFilter(e.target.value)}
                style={{
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid #E5E0D8',
                  fontSize: '13px',
                  background: '#FFFFFF',
                  color: '#44403C',
                  outline: 'none',
                  cursor: 'pointer',
                }}
              >
                <option value="all">All Rounds</option>
                <option value="round1">Round 1 Evaluated</option>
                <option value="round2">Round 2 Evaluated</option>
                <option value="round3">Round 3 Evaluated</option>
              </select>
            </div>
          </div>

          {/* Evaluations Grid */}
          {evalLoading ? (
            <div style={{ padding: '60px 0', textAlign: 'center', fontFamily: 'var(--font-mono)', color: '#78716C', fontSize: '13px' }}>
              [SYNCHRONIZING MENTOR SCORECARD MATRIX...]
            </div>
          ) : evaluations.length === 0 ? (
            <div style={{ padding: '40px 0', textAlign: 'center', fontFamily: 'var(--font-mono)', color: '#78716C', fontSize: '13px' }}>
              No team evaluation scorecards found.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {evaluations
                .filter((row) => {
                  const matchesSearch =
                    evalSearch === '' ||
                    row.teamName.toLowerCase().includes(evalSearch.toLowerCase()) ||
                    row.teamId.toLowerCase().includes(evalSearch.toLowerCase()) ||
                    (row.deskNumber && row.deskNumber.toLowerCase().includes(evalSearch.toLowerCase()));

                  const matchesMentor =
                    mentorFilter === 'all' ||
                    row.assignedMentor?.mentorId === mentorFilter ||
                    row.assignedMentor?.name === mentorFilter;

                  let matchesRound = true;
                  if (roundFilter === 'round1') matchesRound = !!row.round1?.isLocked;
                  if (roundFilter === 'round2') matchesRound = !!row.round2?.isLocked;
                  if (roundFilter === 'round3') matchesRound = !!row.round3?.isLocked;

                  return matchesSearch && matchesMentor && matchesRound;
                })
                .map((team) => {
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
                        key={roundKey}
                        style={{
                          background: '#FAF7F2',
                          borderRadius: '14px',
                          padding: '18px 20px',
                          border: '1px solid #EAE5DC',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          minHeight: '180px',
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

                        {/* Exclusive Override Action Buttons */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px' }}>
                          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              onClick={() => isLocked && setUnlockTarget({ teamId: team.teamId, roundKey })}
                              disabled={!isLocked}
                              title={isLocked ? 'Unlock round to allow mentor re-submission' : 'Round is not locked yet'}
                              style={{
                                padding: '6px 14px',
                                borderRadius: '8px',
                                border: '1px solid #D6D3D1',
                                background: '#FFFFFF',
                                fontSize: '12px',
                                fontWeight: 500,
                                color: isLocked ? '#44403C' : '#A8A29E',
                                cursor: isLocked ? 'pointer' : 'not-allowed',
                                opacity: isLocked ? 1 : 0.6,
                                transition: 'all 0.15s ease',
                              }}
                              onMouseEnter={(e) => {
                                if (isLocked) e.currentTarget.style.borderColor = '#A8A29E';
                              }}
                              onMouseLeave={(e) => {
                                if (isLocked) e.currentTarget.style.borderColor = '#D6D3D1';
                              }}
                            >
                              Unlock Round
                            </button>

                            <button
                              type="button"
                              onClick={() => openOverrideModal(team.teamId, roundKey, team.teamName)}
                              style={{
                                padding: '6px 14px',
                                borderRadius: '8px',
                                border: '1px solid #C2410C',
                                background: '#FFFFFF',
                                fontSize: '12px',
                                fontWeight: 600,
                                color: '#C2410C',
                                cursor: 'pointer',
                                transition: 'all 0.15s ease',
                              }}
                              onMouseEnter={(e) => (e.currentTarget.style.background = '#FFF7ED')}
                              onMouseLeave={(e) => (e.currentTarget.style.background = '#FFFFFF')}
                            >
                              Override Score
                            </button>
                          </div>

                          <div>
                            <button
                              type="button"
                              onClick={() => openFeedbackModal(team.teamId, roundKey, team.teamName, notes)}
                              style={{
                                padding: '6px 14px',
                                borderRadius: '8px',
                                border: '1px solid #0369A1',
                                background: '#FFFFFF',
                                fontSize: '12px',
                                fontWeight: 600,
                                color: '#0369A1',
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
                      {/* Top Bar: Team & Mentor Metadata */}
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
                              DESK: {team.deskNumber || 'Unassigned'}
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

      {/* TAB 2: AUDIT LOGS & EVENT TRAIL (ONLY IN HIJACKING) */}
      {activeTab === 'AUDIT_LOGS' && (
        <div style={{ animation: 'fadeIn 0.2s ease-out' }}>
          {/* Spec Header */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              marginBottom: '28px',
              borderBottom: '1px solid #EAE5DC',
              paddingBottom: '20px',
            }}
          >
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#DC2626', fontWeight: 700, letterSpacing: '0.08em', marginBottom: '6px' }}>
                RESTRICTED ACCESS // CLASSIFIED EVENT LOGS
              </div>
              <h1 style={{ fontFamily: 'var(--font-mono)', fontSize: '26px', fontWeight: 700, margin: 0, color: '#1C1917', letterSpacing: '-0.02em' }}>
                Audit Trail & Event Log
              </h1>
              <div style={{ fontSize: '13.5px', color: '#78716C', marginTop: '4px' }}>
                Immutable chronological record of administrative logins, overrides, phase transitions, and actions.
              </div>
            </div>

            <button
              onClick={loadFullAuditLogs}
              disabled={auditLoading}
              style={{
                padding: '8px 16px',
                background: '#FFFFFF',
                border: '1px solid #D6D3D1',
                borderRadius: '8px',
                fontFamily: 'var(--font-mono)',
                fontSize: '11.5px',
                fontWeight: 700,
                color: '#1C1917',
                cursor: auditLoading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span>{auditLoading ? 'SYNCING...' : 'REFRESH LOGS ⟳'}</span>
            </button>
          </div>

          {/* Filter Row */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '28px', alignItems: 'center' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#78716C', fontWeight: 700, marginRight: '4px' }}>
              FILTER:
            </span>
            {[
              { key: '', label: 'ALL EVENTS' },
              { key: 'ALL_LOGINS', label: 'ALL LOGINS 🔑' },
              { key: 'ALL_LOGOUTS', label: 'ALL LOGOUTS 🚪' },
              { key: 'STUDENT_LOGIN', label: 'STUDENT LOGIN' },
              { key: 'STUDENT_LOGOUT', label: 'STUDENT LOGOUT' },
              { key: 'MENTOR_LOGIN', label: 'MENTOR LOGIN' },
              { key: 'MENTOR_LOGOUT', label: 'MENTOR LOGOUT' },
              { key: 'ADMIN_LOGIN', label: 'ADMIN LOGIN' },
              { key: 'ADMIN_LOGOUT', label: 'ADMIN LOGOUT' },
              { key: 'PHASE_TOGGLED', label: 'PHASE TOGGLED' },
              { key: 'BROADCAST_SENT', label: 'BROADCAST SENT' },
              { key: 'SCORE_OVERRIDDEN', label: 'SCORE OVERRIDDEN' },
              { key: 'TEAM_DISQUALIFIED', label: 'DISQUALIFIED' },
            ].map((f) => (
              <button
                key={f.key}
                onClick={() => setActionFilter(f.key)}
                style={{
                  padding: '6px 12px',
                  background: actionFilter === f.key ? '#1C1917' : '#FAF7F2',
                  color: actionFilter === f.key ? '#FFFFFF' : '#57534E',
                  border: actionFilter === f.key ? '1px solid #1C1917' : '1px solid #E5E0D8',
                  borderRadius: '8px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Table */}
          {auditLoading ? (
            <div style={{ padding: '60px 0', textAlign: 'center', fontFamily: 'var(--font-mono)', color: '#78716C', fontSize: '13px' }}>
              [SYNCHRONIZING AUDIT TRAIL DATA STREAM...]
            </div>
          ) : fullAuditLogs.length === 0 ? (
            <div style={{ padding: '40px 0', textAlign: 'center', fontFamily: 'var(--font-mono)', color: '#78716C', fontSize: '13px' }}>
              No audit logs recorded matching this filter.
            </div>
          ) : (
            <div style={{ overflowX: 'auto', background: '#FFFFFF', borderRadius: '16px', border: '1px solid #EAE5DC', padding: '12px 20px', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontFamily: 'var(--font-mono)', fontSize: '12px', minWidth: '680px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #EAE5DC' }}>
                    <th style={{ padding: '14px 16px 14px 0', color: '#78716C', fontWeight: 700, fontSize: '11px', letterSpacing: '0.06em', width: '130px' }}>TIMESTAMP</th>
                    <th style={{ padding: '14px 16px', color: '#78716C', fontWeight: 700, fontSize: '11px', letterSpacing: '0.06em' }}>ACTOR / ADMIN</th>
                    <th style={{ padding: '14px 16px', color: '#78716C', fontWeight: 700, fontSize: '11px', letterSpacing: '0.06em' }}>ACTION</th>
                    <th style={{ padding: '14px 16px', color: '#78716C', fontWeight: 700, fontSize: '11px', letterSpacing: '0.06em' }}>TARGET</th>
                    <th style={{ padding: '14px 16px', color: '#78716C', fontWeight: 700, fontSize: '11px', letterSpacing: '0.06em' }}>OPERATIONAL REASON</th>
                    <th style={{ padding: '14px 0 14px 16px', color: '#78716C', fontWeight: 700, fontSize: '11px', letterSpacing: '0.06em', textAlign: 'right', width: '80px' }}>DETAILS</th>
                  </tr>
                </thead>
                <tbody>
                  {fullAuditLogs.map((log) => {
                    const isExpanded = expandedLogId === log.logId;
                    const isLogin = log.action.includes('LOGIN') && !log.action.includes('FAILED') && !log.action.includes('BLOCKED');
                    const isLogout = log.action.includes('LOGOUT');
                    const isCritical = log.action.includes('DISQUALIFY') || log.action.includes('DELETE') || log.action.includes('FAILED') || log.action.includes('BLOCKED');
                    const isWarning = log.action.includes('OVERRIDE') || log.action.includes('UNLOCK') || log.action.includes('TOGGLE');
                    const isBroadcast = log.action.includes('BROADCAST') || log.action.includes('ANNOUNCEMENT');

                    const badgeBg = isLogin ? '#F0FDF4' : isLogout ? '#F1F5F9' : isCritical ? '#FEF2F2' : isWarning ? '#FFFBEB' : isBroadcast ? '#EFF6FF' : '#FAF7F2';
                    const badgeColor = isLogin ? '#16A34A' : isLogout ? '#475569' : isCritical ? '#DC2626' : isWarning ? '#D97706' : isBroadcast ? '#2563EB' : '#1C1917';
                    const badgeBorder = isLogin ? '#BBF7D0' : isLogout ? '#CBD5E1' : isCritical ? '#FECACA' : isWarning ? '#FDE68A' : isBroadcast ? '#BFDBFE' : '#EAE5DC';

                    return (
                      <React.Fragment key={log.logId}>
                        <tr style={{ borderBottom: '1px solid #F3EFEA' }}>
                          <td style={{ padding: '14px 16px 14px 0', verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                            <div style={{ color: '#1C1917', fontWeight: 600 }}>
                              {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                            </div>
                            <div style={{ fontSize: '11px', color: '#8C827A', marginTop: '2px' }}>
                              {new Date(log.timestamp).toLocaleDateString()}
                            </div>
                          </td>

                          <td style={{ padding: '14px 16px', verticalAlign: 'top' }}>
                            <div style={{ fontWeight: 700, color: '#1C1917' }}>{log.adminName || 'System'}</div>
                            <div style={{ fontSize: '11px', color: '#8C827A', marginTop: '2px' }}>{log.adminId}</div>
                          </td>

                          <td style={{ padding: '14px 16px', verticalAlign: 'top' }}>
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                padding: '3px 8px',
                                borderRadius: '6px',
                                fontSize: '11px',
                                fontWeight: 700,
                                letterSpacing: '0.02em',
                                background: badgeBg,
                                color: badgeColor,
                                border: `1px solid ${badgeBorder}`,
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {log.action}
                            </span>
                          </td>

                          <td style={{ padding: '14px 16px', verticalAlign: 'top' }}>
                            <span style={{ fontWeight: 600, color: '#1C1917' }}>
                              {log.targetType}: {log.targetId || 'GLOBAL'}
                            </span>
                          </td>

                          <td style={{ padding: '14px 16px', verticalAlign: 'top', color: '#57534E' }}>
                            {log.reason || '—'}
                          </td>

                          <td style={{ padding: '16px 0 16px 16px', verticalAlign: 'top', textAlign: 'right' }}>
                            <button
                              onClick={() => setExpandedLogId(isExpanded ? null : log.logId)}
                              style={{
                                padding: '4px 8px',
                                background: 'transparent',
                                border: '1px solid #D6D3D1',
                                borderRadius: '4px',
                                fontFamily: 'var(--font-mono)',
                                fontSize: '11px',
                                cursor: 'pointer',
                              }}
                            >
                              {isExpanded ? 'LESS' : 'MORE'}
                            </button>
                          </td>
                        </tr>

                        {isExpanded && (
                          <tr style={{ borderBottom: '1px solid #EAE5DC' }}>
                            <td colSpan={6} style={{ padding: '16px 0' }}>
                              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#78716C', marginBottom: '6px' }}>
                                EVENT PAYLOAD TELEMETRY:
                              </div>
                              <pre
                                style={{
                                  margin: 0,
                                  background: '#FAF8F5',
                                  padding: '16px',
                                  border: '1px solid #EAE5DC',
                                  borderRadius: '8px',
                                  fontFamily: 'var(--font-mono)',
                                  fontSize: '11px',
                                  overflowX: 'auto',
                                  color: '#1C1917',
                                  lineHeight: 1.4,
                                }}
                              >
                                {JSON.stringify(log.details || log, null, 2)}
                              </pre>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB: TEAMS GOVERNANCE & DISQUALIFICATION NEXUS (EXCLUSIVE TO HIJACKING) */}
      {activeTab === 'TEAMS_CONTROL' && (
        <div style={{ animation: 'fadeIn 0.2s ease-out' }}>
          {/* Header */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              gap: '16px',
              marginBottom: '24px',
              borderBottom: '1px solid #EAE5DC',
              paddingBottom: '20px',
            }}
          >
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#DC2626', fontWeight: 700, letterSpacing: '0.08em', marginBottom: '6px' }}>
                EXECUTIVE AUTHORITY // DISQUALIFICATION NEXUS
              </div>
              <h1
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '26px',
                  fontWeight: 700,
                  color: '#1C1917',
                  margin: 0,
                  letterSpacing: '-0.02em',
                }}
              >
                Teams & Disqualification Nexus
              </h1>
              <p style={{ margin: '6px 0 0 0', fontSize: '13.5px', color: '#78716C' }}>
                Complete governance over hackathon teams. Disqualify (trigger emergency lockout) or restore teams with classified executive privilege.
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                onClick={loadTeamsData}
                disabled={teamsLoading}
                style={{
                  padding: '9px 16px',
                  background: '#FFFFFF',
                  border: '1px solid #D6D3D1',
                  borderRadius: '10px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#1C1917',
                  cursor: teamsLoading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <span>{teamsLoading ? 'SYNCING...' : 'REFRESH TEAMS ⟳'}</span>
              </button>

              <button
                onClick={() => {
                  setCreatedCredentials(null);
                  setShowAddTeamModal(true);
                }}
                style={{
                  padding: '9px 18px',
                  borderRadius: '10px',
                  border: 'none',
                  background: '#EA580C',
                  color: '#FFFFFF',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 2px 8px rgba(234, 88, 12, 0.25)',
                }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                <span>Add Team</span>
              </button>
            </div>
          </div>

          {/* Search and Filters Bar */}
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
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </span>
              <input
                type="text"
                placeholder="Search by team name, ID, lead, desk, or theme..."
                value={teamSearch}
                onChange={(e) => setTeamSearch(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px 9px 36px',
                  borderRadius: '10px',
                  border: '1px solid #E5E0D8',
                  fontSize: '13px',
                  boxSizing: 'border-box',
                  outline: 'none',
                }}
              />
            </div>

            {/* University Filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#78716C', whiteSpace: 'nowrap' }}>Campus:</span>
              <select
                value={teamUniFilter}
                onChange={(e) => setTeamUniFilter(e.target.value)}
                style={{
                  padding: '8px 12px',
                  borderRadius: '10px',
                  border: '1px solid #E5E0D8',
                  background: '#FAF7F2',
                  fontSize: '13px',
                  color: '#1C1917',
                  cursor: 'pointer',
                  fontWeight: 500,
                  outline: 'none',
                }}
              >
                <option value="all">All Universities</option>
                <option value="Swarnim">Swarnim University</option>
                <option value="SU">Swaminarayan University (SU)</option>
              </select>
            </div>

            {/* Status Filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#78716C', whiteSpace: 'nowrap' }}>Status:</span>
              <select
                value={teamStatusFilter}
                onChange={(e) => setTeamStatusFilter(e.target.value)}
                style={{
                  padding: '8px 12px',
                  borderRadius: '10px',
                  border: '1px solid #E5E0D8',
                  background: '#FAF7F2',
                  fontSize: '13px',
                  color: '#1C1917',
                  cursor: 'pointer',
                  fontWeight: 500,
                  outline: 'none',
                }}
              >
                <option value="all">All Statuses</option>
                <option value="active">Active / Evaluated</option>
                <option value="disqualified">Disqualified (SOS Locked)</option>
              </select>
            </div>

            {/* Sort By */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#78716C', whiteSpace: 'nowrap' }}>Sort:</span>
              <select
                value={teamSortBy}
                onChange={(e) => setTeamSortBy(e.target.value as any)}
                style={{
                  padding: '8px 12px',
                  borderRadius: '10px',
                  border: '1px solid #E5E0D8',
                  background: '#FAF7F2',
                  fontSize: '13px',
                  color: '#1C1917',
                  cursor: 'pointer',
                  fontWeight: 500,
                  outline: 'none',
                }}
              >
                <option value="name">Name (A-Z)</option>
                <option value="desk">Desk Number</option>
                <option value="score">Total Score (High-Low)</option>
              </select>
            </div>
          </div>

          {/* Cards Grid or Empty State */}
          {teamsLoading ? (
            <div style={{ padding: '60px', textAlign: 'center', background: '#FFFFFF', borderRadius: '16px', border: '1px solid #EAE5DC' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', color: '#78716C' }}>
                Fetching registered teams and status telemetry...
              </div>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                gap: '20px',
              }}
            >
              {teams
                .filter((t) => {
                  if (teamUniFilter !== 'all' && t.university && t.university !== teamUniFilter) {
                    return false;
                  }
                  if (teamStatusFilter !== 'all') {
                    if (teamStatusFilter === 'disqualified' && t.status !== 'disqualified') return false;
                    if (teamStatusFilter === 'active' && t.status === 'disqualified') return false;
                  }
                  if (teamSearch.trim() === '') return true;
                  const q = teamSearch.toLowerCase();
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
                  if (teamSortBy === 'name') return a.teamName.localeCompare(b.teamName);
                  if (teamSortBy === 'desk') return (a.deskNumber || '').localeCompare(b.deskNumber || '');
                  if (teamSortBy === 'score') {
                    const scoreA = (a.scores?.round1?.total || 0) + (a.scores?.round2?.total || 0) + (a.scores?.round3?.total || 0);
                    const scoreB = (b.scores?.round1?.total || 0) + (b.scores?.round2?.total || 0) + (b.scores?.round3?.total || 0);
                    return scoreB - scoreA;
                  }
                  return 0;
                })
                .map((team) => {
                  const leader = team.members?.find((m) => m.role === 'LEADER');
                  const isEvaluated = Boolean(
                    (team.scores?.round1?.total !== undefined && team.scores.round1.total > 0) ||
                    (team.scores?.round2?.total !== undefined && team.scores.round2.total > 0) ||
                    (team.scores?.round3?.total !== undefined && team.scores.round3.total > 0)
                  );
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

                      {/* Bottom Footer: Registered Desk & Action Icons */}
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

                        {/* Action Icons (Eye & Disqualify / Restore) */}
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

                          {/* Disqualify / Restore Button (Crucial executive action exclusive to Hijacking) */}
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
        </div>
      )}

      {/* Announcement Quick Modal */}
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

      {/* Create Master Admin Account Modal */}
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
                executeToggle(pendingToggle.key, pendingToggle.newValue, toggleReason || 'Admin confirmed disruptive gate switch from Hijacking Control Center');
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

      {/* Unlock Round Modal (Exclusive to Hijacking) */}
      {unlockTarget && (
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
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            }}
          >
            <h3 style={{ margin: '0 0 8px 0', fontSize: '17px', color: '#1C1917', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>🔓</span> Unlock Round {unlockTarget.roundKey.toUpperCase()}
            </h3>
            <p style={{ margin: '0 0 16px 0', fontSize: '13px', color: '#78716C' }}>
              Unlocking this round will allow the mentor to modify and re-submit the evaluation score.
            </p>
            <form onSubmit={handleUnlockSubmit}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#44403C', marginBottom: '6px' }}>
                  REASON FOR AUDIT TRAIL *
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Explain why this round is being unlocked..."
                  value={unlockReason}
                  onChange={(e) => setUnlockReason(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #D6D3D1',
                    fontSize: '13px',
                    boxSizing: 'border-box',
                    outline: 'none',
                    fontFamily: 'inherit',
                  }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setUnlockTarget(null)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: '1px solid #D6D3D1',
                    background: '#FFFFFF',
                    fontSize: '12px',
                    cursor: 'pointer',
                    fontWeight: 600,
                    color: '#57534E',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={unlocking}
                  style={{
                    padding: '8px 18px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#D97706',
                    color: '#FFFFFF',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: unlocking ? 'not-allowed' : 'pointer',
                  }}
                >
                  {unlocking ? 'Unlocking...' : 'Confirm Unlock'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Override Score Modal (Exclusive to Hijacking) */}
      {overrideTarget && (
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
              maxWidth: '520px',
              width: '100%',
              border: '1px solid #EAE5DC',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '17px', color: '#1C1917' }}>
                  Override Score: {overrideTarget.teamName}
                </h3>
                <span style={{ fontSize: '12px', color: '#78716C', fontFamily: 'var(--font-mono)' }}>
                  Round: {overrideTarget.roundKey.toUpperCase()}
                </span>
              </div>
              <button
                onClick={() => setOverrideTarget(null)}
                style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#78716C' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleOverrideSubmit}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
                {Object.entries(CATEGORY_DEFS[overrideTarget.roundKey] || {}).map(([key, def]) => (
                  <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label style={{ fontSize: '13px', color: '#44403C' }}>
                      {def.label} (Max: {def.max})
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={def.max}
                      value={overrideCategories[key] ?? 0}
                      onChange={(e) => {
                        const val = Math.min(def.max, Math.max(0, Number(e.target.value) || 0));
                        setOverrideCategories((prev) => ({ ...prev, [key]: val }));
                      }}
                      style={{
                        width: '70px',
                        padding: '6px 8px',
                        borderRadius: '6px',
                        border: '1px solid #D6D3D1',
                        fontSize: '13px',
                        textAlign: 'right',
                        fontFamily: 'var(--font-mono)',
                      }}
                    />
                  </div>
                ))}
              </div>

              <div
                style={{
                  padding: '10px 14px',
                  background: '#F5F5F4',
                  borderRadius: '8px',
                  marginBottom: '16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span style={{ fontSize: '13px', fontWeight: 600, color: '#1C1917' }}>Calculated Total:</span>
                <span style={{ fontSize: '16px', fontWeight: 700, fontFamily: 'var(--font-mono)', color: '#2563EB' }}>
                  {Object.values(overrideCategories).reduce((sum, n) => sum + (Number(n) || 0), 0)} pts
                </span>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#44403C', marginBottom: '6px' }}>
                  EVALUATOR / MENTOR NOTES
                </label>
                <textarea
                  rows={2}
                  value={overrideNotes}
                  onChange={(e) => setOverrideNotes(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 10px',
                    borderRadius: '8px',
                    border: '1px solid #D6D3D1',
                    fontSize: '12px',
                    boxSizing: 'border-box',
                    fontFamily: 'inherit',
                  }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#44403C', marginBottom: '6px' }}>
                  AUDIT REASON FOR SCORE OVERRIDE *
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="Explain why this score is being administratively overridden..."
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 10px',
                    borderRadius: '8px',
                    border: '1px solid #D6D3D1',
                    fontSize: '12px',
                    boxSizing: 'border-box',
                    fontFamily: 'inherit',
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setOverrideTarget(null)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: '1px solid #D6D3D1',
                    background: '#FFFFFF',
                    fontSize: '12px',
                    cursor: 'pointer',
                    fontWeight: 600,
                    color: '#57534E',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={overriding}
                  style={{
                    padding: '8px 18px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#2563EB',
                    color: '#FFFFFF',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: overriding ? 'not-allowed' : 'pointer',
                  }}
                >
                  {overriding ? 'Saving...' : 'Apply Score Override'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Feedback Modal (Exclusive to Hijacking) */}
      {feedbackTarget && (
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
              maxWidth: '520px',
              width: '100%',
              border: '1px solid #EAE5DC',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '17px', color: '#1C1917' }}>
                  Edit Mentor Feedback: {feedbackTarget.teamName}
                </h3>
                <span style={{ fontSize: '12px', color: '#78716C', fontFamily: 'var(--font-mono)' }}>
                  Round: {feedbackTarget.roundKey.toUpperCase()}
                </span>
              </div>
              <button
                onClick={() => setFeedbackTarget(null)}
                style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#78716C' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleFeedbackSubmit}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#44403C', marginBottom: '6px' }}>
                  MENTOR FEEDBACK / REVIEW TEXT *
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Enter or update the mentor's constructive feedback for this team..."
                  value={editingFeedbackText}
                  onChange={(e) => setEditingFeedbackText(e.target.value)}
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

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#44403C', marginBottom: '6px' }}>
                  AUDIT REASON FOR FEEDBACK UPDATE (OPTIONAL)
                </label>
                <textarea
                  rows={2}
                  placeholder="Reason for administrative feedback edit..."
                  value={feedbackReason}
                  onChange={(e) => setFeedbackReason(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 10px',
                    borderRadius: '8px',
                    border: '1px solid #D6D3D1',
                    fontSize: '12px',
                    boxSizing: 'border-box',
                    fontFamily: 'inherit',
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setFeedbackTarget(null)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: '1px solid #D6D3D1',
                    background: '#FFFFFF',
                    fontSize: '12px',
                    cursor: 'pointer',
                    fontWeight: 600,
                    color: '#57534E',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingFeedback}
                  style={{
                    padding: '8px 18px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#4F46E5',
                    color: '#FFFFFF',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: savingFeedback ? 'not-allowed' : 'pointer',
                  }}
                >
                  {savingFeedback ? 'Saving...' : 'Save Feedback'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Disqualify Confirmation Modal (Crucial Executive Feature strictly in Hijacking) */}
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

      {/* Add Team Modal */}
      {showAddTeamModal && (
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
              maxWidth: '540px',
              width: '100%',
              border: '1px solid #EAE5DC',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#1C1917', fontFamily: 'var(--font-mono)' }}>
                Onboard New Team
              </h3>
              <button
                onClick={() => setShowAddTeamModal(false)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#6D6964', padding: '4px', fontSize: '20px', lineHeight: 1 }}
              >
                ×
              </button>
            </div>

            {createdCredentials ? (
              <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: '10px', padding: '18px', marginBottom: '16px' }}>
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
                      borderRadius: '8px',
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
                      setShowAddTeamModal(false);
                    }}
                    style={{
                      padding: '8px 14px',
                      borderRadius: '8px',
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
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px' }}>
                      Team Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., Neural Knights"
                      value={newTeamName}
                      onChange={(e) => setNewTeamName(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #D6D3D1', fontSize: '13px', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px' }}>
                      University *
                    </label>
                    <select
                      required
                      value={newUniversity}
                      onChange={(e) => setNewUniversity(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #D6D3D1', fontSize: '13px', boxSizing: 'border-box', background: '#FFFFFF' }}
                    >
                      <option value="">Select Campus</option>
                      <option value="Swarnim">Swarnim University</option>
                      <option value="SU">Swaminarayan University (SU)</option>
                    </select>
                  </div>
                </div>

                {/* Leader Info */}
                <div style={{ borderTop: '1px solid #EAE5DC', paddingTop: '14px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#EA580C', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '10px', display: 'block' }}>
                    Team Leader (Required)
                  </span>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '10px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#6D6964', marginBottom: '4px' }}>Full Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="Leader Name"
                        value={member1Name}
                        onChange={(e) => setMember1Name(e.target.value)}
                        style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D6D3D1', fontSize: '13px', boxSizing: 'border-box' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#6D6964', marginBottom: '4px' }}>Email *</label>
                      <input
                        type="email"
                        required
                        placeholder="leader@college.edu"
                        value={member1Email}
                        onChange={(e) => setMember1Email(e.target.value)}
                        style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D6D3D1', fontSize: '13px', boxSizing: 'border-box' }}
                      />
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#6D6964', marginBottom: '4px' }}>GitHub Username (Optional)</label>
                    <input
                      type="text"
                      placeholder="githubusername"
                      value={member1Github}
                      onChange={(e) => setMember1Github(e.target.value)}
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #D6D3D1', fontSize: '13px', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>

                {/* Desk & Passcode */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', borderTop: '1px solid #EAE5DC', paddingTop: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px' }}>
                      Desk Allocation
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Desk 18 (Lab 2)"
                      value={newDeskNumber}
                      onChange={(e) => setNewDeskNumber(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #D6D3D1', fontSize: '13px', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px' }}>
                      Custom Passcode (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="Auto-generated if empty"
                      value={newPasscode}
                      onChange={(e) => setNewPasscode(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #D6D3D1', fontSize: '13px', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setShowAddTeamModal(false)}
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
                    disabled={creatingTeam}
                    style={{
                      padding: '10px 20px',
                      borderRadius: '8px',
                      border: 'none',
                      background: '#EA580C',
                      color: '#FFFFFF',
                      fontSize: '13px',
                      fontWeight: 700,
                      cursor: creatingTeam ? 'not-allowed' : 'pointer',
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

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-8px); }
          40%, 80% { transform: translateX(8px); }
        }
      `}</style>
    </div>
  );
};
