import { getSocketUrl, getApiUrl } from './api';
export { getSocketUrl, getApiUrl };

const ADMIN_TOKEN_KEY = 'pixelrush_admin_token';
const ADMIN_DATA_KEY = 'pixelrush_admin_data';

export interface AdminProfile {
  adminId: string;
  name: string;
  email: string;
  role: 'SUPER_ADMIN' | 'OPERATIONS';
}

export interface EventPhasesData {
  key: string;
  registrationsOpen: boolean;
  problemStatementsReleased: boolean;
  submissionPortalUnlocked: boolean;
  round1Active: boolean;
  round2Active: boolean;
  round3Active: boolean;
  finalistsLive: boolean;
  certificatesEnabled: boolean;
  publicLeaderboardLive: boolean;
  countdownTarget: string;
  submissionDeadline: string;
  lastModifiedBy?: { adminId: string; adminName: string };
  lastModifiedAt?: string;
  history?: Array<{
    phaseKey: string;
    previousValue: boolean;
    newValue: boolean;
    changedBy: string | { adminId: string; adminName: string };
    reason: string;
    changedAt: string;
  }>;
}

export interface TelemetryData {
  totalTeams: number;
  activeTeams: number;
  disqualifiedTeams: number;
  deletedTeams: number;
  problemSelected: number;
  draftSubmissions: number;
  lockedSubmissions: number;
  sos: {
    open: number;
    inProgress: number;
    resolved: number;
    total: number;
  };
  problemDistribution: Array<{ problemId: string; count: number }>;
  roundProgress: {
    round1: { evaluated: number; total: number; percentage: number };
    round2: { evaluated: number; total: number; percentage: number };
    round3: { evaluated: number; total: number; percentage: number };
  };
  mentorCount: number;
}

export interface AdminProblemStatement {
  problemId: string;
  title: string;
  track: string;
  category: string;
  description: string;
  specs: string[];
  deliverables: string[];
  tags: string[];
  isLocked: boolean;
  pdfAttachment?: {
    filename: string;
    originalName: string;
    size: number;
    mimeType: string;
    uploadedAt: string;
    url: string;
  };
  teamCount?: number;
}

export interface AdminMentor {
  mentorId: string;
  name: string;
  email: string;
  track: string;
  university?: 'SU' | 'Swarnim' | string;
  zone: string;
  avatar?: string;
  avatarUrl?: string;
  assignedTeams: string[];
  assignedTeamObjects?: Array<{
    teamId: string;
    teamName: string;
    university?: string;
    deskNumber?: string;
    track?: string;
  }>;
  teamCount: number;
  capacityPercentage: number;
}

export interface AdminTeam {
  teamId: string;
  teamName: string;
  university?: 'SU' | 'Swarnim' | string;
  deskNumber?: string;
  status: 'active' | 'disqualified' | 'deleted';
  disqualifiedReason?: string;
  disqualifiedAt?: string;
  assignedMentor?: {
    mentorId?: string;
    name: string;
    track: string;
  };
  problemStatementId?: string | null;
  problemStatementLocked?: boolean;
  submission?: {
    figmaUrl?: string;
    githubUrl?: string;
    deployUrl?: string;
    notes?: string;
    isDraft?: boolean;
    isLocked?: boolean;
    receiptCode?: string;
  };
  scores?: {
    round1?: { total?: number; isLocked?: boolean; mentorName?: string; notes?: string; categories?: Record<string, number> };
    round2?: { total?: number; isLocked?: boolean; mentorName?: string; notes?: string; categories?: Record<string, number> };
    round3?: { total?: number; isLocked?: boolean; mentorName?: string; notes?: string; categories?: Record<string, number> };
  };
  members?: Array<{
    name: string;
    email: string;
    github?: string;
    role: 'LEADER' | 'MEMBER';
  }>;
  flags?: Array<{
    flagId: string;
    reason: string;
    mentorName: string;
    timestamp: string;
  }>;
}

export interface AuditLogEntry {
  _id?: string;
  logId: string;
  adminId: string;
  adminName: string;
  adminEmail?: string;
  action: string;
  targetType: string;
  targetId: string;
  details?: Record<string, unknown>;
  reason: string;
  ipAddress?: string;
  timestamp: string;
}

export interface JuryLeaderboardEntry {
  rank: number;
  teamId: string;
  teamName: string;
  university?: 'SU' | 'Swarnim' | string;
  deskNumber: string;
  track: string;
  status: string;
  round1: { total: number; isLocked: boolean; mentor: string } | null;
  round2: { total: number; isLocked: boolean; mentor: string } | null;
  round3: { total: number; isLocked: boolean; mentor: string } | null;
  grandTotal: number;
  lockedRoundsCount: number;
  discrepancy: string | null;
  submission: {
    githubUrl?: string;
    deployUrl?: string;
    figmaUrl?: string;
    isLocked?: boolean;
  };
}

export function getStoredAdminToken(): string | null {
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function setStoredAdminToken(token: string): void {
  localStorage.setItem(ADMIN_TOKEN_KEY, token);
}

export function getStoredAdminData(): AdminProfile | null {
  const raw = localStorage.getItem(ADMIN_DATA_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setStoredAdminData(data: AdminProfile): void {
  localStorage.setItem(ADMIN_DATA_KEY, JSON.stringify(data));
}

export function clearStoredAdminToken(): void {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
  localStorage.removeItem(ADMIN_DATA_KEY);
}

const API_BASE = '/api/admin';

async function adminRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredAdminToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const fullUrl = getApiUrl(endpoint);
  const response = await fetch(fullUrl, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    clearStoredAdminToken();
    if (window.location.pathname.startsWith('/pixelmasters/dashboard')) {
      window.location.href = '/pixelmasters/login?expired=true';
    }
  }

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    const message = errorBody.message || errorBody.error || `Request failed (${response.status})`;
    throw new Error(message);
  }

  return response.json();
}

export const adminApi = {
  // Auth
  async login(email: string, password: string): Promise<{ token: string; admin: AdminProfile }> {
    const res = await adminRequest<{ token: string; admin: AdminProfile }>(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    setStoredAdminToken(res.token);
    setStoredAdminData(res.admin);
    return res;
  },

  async verifySession(): Promise<{ admin: AdminProfile }> {
    return adminRequest<{ admin: AdminProfile }>(`${API_BASE}/auth/session`);
  },

  async logout(): Promise<void> {
    try {
      await adminRequest(`${API_BASE}/auth/logout`, { method: 'POST' });
    } finally {
      clearStoredAdminToken();
    }
  },

  // Telemetry
  async getTelemetry(): Promise<TelemetryData> {
    return adminRequest<TelemetryData>(`${API_BASE}/telemetry`);
  },

  // Master Phases
  async getPhases(): Promise<{ phases: EventPhasesData }> {
    return adminRequest<{ phases: EventPhasesData }>(`${API_BASE}/phases`);
  },

  async togglePhase(phaseKey: string, value: boolean, reason: string): Promise<{ phases: EventPhasesData; message: string }> {
    return adminRequest<{ phases: EventPhasesData; message: string }>(`${API_BASE}/phases/toggle`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phaseKey, value, reason }),
    });
  },

  async updateCountdown(payload: { countdownTarget?: string; submissionDeadline?: string; reason: string }): Promise<{ phases: EventPhasesData }> {
    return adminRequest<{ phases: EventPhasesData }>(`${API_BASE}/phases/countdown`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },

  async extendDeadline(minutes: number, reason: string): Promise<{ phases: EventPhasesData; message: string }> {
    return adminRequest<{ phases: EventPhasesData; message: string }>(`${API_BASE}/phases/extend-deadline`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ minutes, reason }),
    });
  },

  async forceCloseSubmissions(reason: string): Promise<{ phases: EventPhasesData; message: string }> {
    return adminRequest<{ phases: EventPhasesData; message: string }>(`${API_BASE}/phases/force-close-submissions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    });
  },

  // Problem Statements
  async getProblemStatements(): Promise<{ statements: AdminProblemStatement[] }> {
    return adminRequest<{ statements: AdminProblemStatement[] }>(`${API_BASE}/problem-statements`);
  },

  async createProblemStatement(statement: Partial<AdminProblemStatement>): Promise<{ statement: AdminProblemStatement }> {
    return adminRequest<{ statement: AdminProblemStatement }>(`${API_BASE}/problem-statements`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(statement),
    });
  },

  async updateProblemStatement(problemId: string, statement: Partial<AdminProblemStatement>): Promise<{ statement: AdminProblemStatement }> {
    return adminRequest<{ statement: AdminProblemStatement }>(`${API_BASE}/problem-statements/${encodeURIComponent(problemId)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(statement),
    });
  },

  async toggleProblemLock(problemId: string): Promise<{ isLocked: boolean; statement: AdminProblemStatement }> {
    return adminRequest<{ isLocked: boolean; statement: AdminProblemStatement }>(`${API_BASE}/problem-statements/${encodeURIComponent(problemId)}/toggle-lock`, {
      method: 'PATCH',
    });
  },

  async uploadProblemPdf(problemId: string, file: File): Promise<{ statement: AdminProblemStatement; message: string }> {
    const formData = new FormData();
    formData.append('pdf', file);
    return adminRequest<{ statement: AdminProblemStatement; message: string }>(`${API_BASE}/problem-statements/${encodeURIComponent(problemId)}/upload-pdf`, {
      method: 'POST',
      body: formData,
    });
  },

  // Mentor Orchestration
  async getMentors(): Promise<{ mentors: AdminMentor[] }> {
    return adminRequest<{ mentors: AdminMentor[] }>(`${API_BASE}/mentors`);
  },

  async onboardMentor(mentor: {
    mentorId: string;
    name: string;
    email: string;
    password: string;
    track: string;
    university?: 'SU' | 'Swarnim';
    zone?: string;
    avatar?: string;
  }): Promise<{ mentor: AdminMentor }> {
    return adminRequest<{ mentor: AdminMentor }>(`${API_BASE}/mentors/onboard`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(mentor),
    });
  },

  async bulkAssignMentor(mentorId: string, teamIds: string[], reason: string): Promise<{ message: string; mentor: AdminMentor }> {
    return adminRequest<{ message: string; mentor: AdminMentor }>(`${API_BASE}/mentors/bulk-assign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mentorId, teamIds, reason }),
    });
  },

  async autoAssignMentors(rebalanceAll = false, reason?: string): Promise<{
    success: boolean;
    message: string;
    assignedCount: number;
    assignments: Array<{ teamId: string; teamName: string; mentorId: string; mentorName: string }>;
  }> {
    return adminRequest(`${API_BASE}/mentors/auto-assign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rebalanceAll, reason }),
    });
  },


  // Evaluations
  async getEvaluationOverview(): Promise<{ evaluations: Array<{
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
  }> }> {
    return adminRequest(`${API_BASE}/evaluations/overview`);
  },

  async unlockEvaluationRound(teamId: string, roundKey: string, reason: string): Promise<{ message: string; round: unknown }> {
    return adminRequest<{ message: string; round: unknown }>(`${API_BASE}/evaluations/unlock-round`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ teamId, roundKey, reason }),
    });
  },

  async overrideEvaluationScore(payload: {
    teamId: string;
    roundKey: string;
    categories: Record<string, number>;
    notes: string;
    reason: string;
  }): Promise<{ message: string; score: unknown }> {
    return adminRequest<{ message: string; score: unknown }>(`${API_BASE}/evaluations/override-score`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },

  async updateEvaluationFeedback(payload: {
    teamId: string;
    roundKey: string;
    feedback: string;
    reason?: string;
  }): Promise<{ success: boolean; message: string; notes: string; round: unknown }> {
    return adminRequest<{ success: boolean; message: string; notes: string; round: unknown }>(`${API_BASE}/evaluations/update-feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },

  // Teams Governance
  async getTeams(status?: string, search?: string, university?: string): Promise<{ teams: AdminTeam[] }> {
    const params = new URLSearchParams();
    if (status && status !== 'all') params.append('status', status);
    if (search) params.append('search', search);
    if (university && university !== 'all') params.append('university', university);
    const qs = params.toString();
    return adminRequest<{ teams: AdminTeam[] }>(`${API_BASE}/teams${qs ? `?${qs}` : ''}`);
  },

  async createTeam(payload: {
    teamName: string;
    university?: 'SU' | 'Swarnim';
    leaderName: string;
    leaderEmail: string;
    leaderGithub?: string;
    leaderPhone?: string;
    deskNumber?: string;
    track?: string;
    password?: string;
    problemStatementId?: string;
  }): Promise<{ success: boolean; team: AdminTeam; passcode: string; message: string }> {
    return adminRequest(`${API_BASE}/teams`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },


  async resetTeamProblem(teamId: string, reason: string): Promise<{ message: string }> {
    return adminRequest<{ message: string }>(`${API_BASE}/teams/${encodeURIComponent(teamId)}/reset-problem`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    });
  },

  async forcePasscodeReset(teamId: string, reason: string, newPassword?: string): Promise<{ newPasscode: string; message: string }> {
    return adminRequest<{ newPasscode: string; message: string }>(`${API_BASE}/teams/${encodeURIComponent(teamId)}/force-passcode-reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason, newPassword }),
    });
  },

  async disqualifyTeam(teamId: string, reason: string): Promise<{ message: string; team: AdminTeam }> {
    return adminRequest<{ message: string; team: AdminTeam }>(`${API_BASE}/teams/${encodeURIComponent(teamId)}/disqualify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    });
  },

  async softDeleteTeam(teamId: string, confirmation: string, reason: string): Promise<{ message: string }> {
    return adminRequest<{ message: string }>(`${API_BASE}/teams/${encodeURIComponent(teamId)}/soft-delete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ confirmation, reason }),
    });
  },

  async restoreTeam(teamId: string): Promise<{ message: string; team: AdminTeam }> {
    return adminRequest<{ message: string; team: AdminTeam }>(`${API_BASE}/teams/${encodeURIComponent(teamId)}/restore`, {
      method: 'POST',
    });
  },

  // Jury Leaderboard
  async getJuryLeaderboard(): Promise<{ leaderboard: JuryLeaderboardEntry[]; lastUpdated: string }> {
    return adminRequest<{ leaderboard: JuryLeaderboardEntry[]; lastUpdated: string }>(`${API_BASE}/jury-leaderboard`);
  },

  // Broadcast
  async sendBroadcast(payload: {
    title: string;
    message: string;
    level: 'INFO' | 'WARNING' | 'CRITICAL';
    target: 'ALL' | 'STUDENTS' | 'MENTORS';
  }): Promise<{ message: string; announcement: unknown }> {
    return adminRequest<{ message: string; announcement: unknown }>(`${API_BASE}/broadcast`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },

  async getBroadcastHistory(): Promise<{ announcements: Array<{
    id: string;
    title: string;
    message: string;
    level: string;
    author: string;
    createdAt?: string;
    timestamp?: string;
  }> }> {
    return adminRequest(`${API_BASE}/broadcast/history`);
  },

  // Audit Logs
  async getAuditLogs(action?: string, adminId?: string): Promise<{ logs: AuditLogEntry[] }> {
    const params = new URLSearchParams();
    if (action) params.append('action', action);
    if (adminId) params.append('adminId', adminId);
    const qs = params.toString();
    return adminRequest<{ logs: AuditLogEntry[] }>(`${API_BASE}/audit-logs${qs ? `?${qs}` : ''}`);
  },

  // Admin Management (Create Master Admin / Operations)
  async getAdmins(): Promise<{ admins: Array<{ adminId: string; name: string; email: string; role: string; createdAt: string }> }> {
    return adminRequest(`${API_BASE}/admins`);
  },

  async createAdmin(payload: {
    adminId?: string;
    name: string;
    email: string;
    password: string;
    role: 'SUPER_ADMIN' | 'OPERATIONS';
  }): Promise<{ success: boolean; admin: unknown; message: string }> {
    return adminRequest(`${API_BASE}/admins/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },
};
