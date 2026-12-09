export interface Member {
  name: string;
  email: string;
  github: string;
  role: 'LEADER' | 'MEMBER';
}

export interface TeamData {
  teamId: string;
  teamName: string;
  university?: 'SU' | 'Swarnim' | string;
  deskNumber?: string;
  status?: 'registered' | 'active' | 'disqualified' | string;
  disqualifiedReason?: string;
  assignedMentor: {
    name: string;
    track: string;
  };
  problemStatementId?: string | null;
  problemStatementLocked?: boolean;
  problemStatementLockedAt?: string | null;
  members?: Member[];
  submission?: {
    figmaUrl?: string;
    githubUrl?: string;
    deployUrl?: string;
    notes?: string;
    isDraft?: boolean;
    isLocked?: boolean;
    submittedAt?: string | null;
    submittedBy?: string | null;
    receiptCode?: string | null;
  };
  activeSos?: {
    requestedBy?: string | null;
    requestedByName?: string | null;
    status: 'NONE' | 'PENDING' | 'ON_THE_WAY' | 'RESOLVED';
    requestedAt?: string | null;
    resolvedBy?: string | null;
    resolvedByName?: string | null;
    resolvedAt?: string | null;
    resolvedRole?: string | null;
  };
}

export interface ProblemStatementItem {
  problemId: string;
  title: string;
  track: string;
  category: string;
  description: string;
  specs: string[];
  deliverables: string[];
  tags: string[];
}

export interface PublicPhasesData {
  registrationsOpen: boolean;
  problemStatementsReleased: boolean;
  submissionPortalUnlocked: boolean;
  round1Active: boolean;
  round2Active: boolean;
  round3Active: boolean;
  finalistsLive: boolean;
  certificatesEnabled: boolean;
  publicLeaderboardLive: boolean;
  submissionDeadline?: string;
  countdownTarget?: string;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  level: 'INFO' | 'WARNING' | 'CRITICAL';
  author: string;
}

const TOKEN_KEY = 'pixelrush_auth_token';

const PRODUCTION_API_URL = 'https://pixelrush-26-bycg.onrender.com';

export const getApiUrl = (path: string = ''): string => {
  let baseUrl = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
  if (!baseUrl && typeof window !== 'undefined') {
    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    baseUrl = isLocalhost ? 'http://localhost:5000' : PRODUCTION_API_URL;
  }
  if (!baseUrl) {
    baseUrl = PRODUCTION_API_URL;
  }

  if (!path) return baseUrl;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${baseUrl}${cleanPath}`;
};

export const getSocketUrl = (): string => {
  const envUrl = import.meta.env.VITE_SOCKET_URL || import.meta.env.VITE_API_URL;
  if (envUrl) {
    return envUrl.replace(/\/$/, '');
  }
  if (typeof window !== 'undefined') {
    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    return isLocalhost ? 'http://localhost:5000' : PRODUCTION_API_URL;
  }
  return PRODUCTION_API_URL;
};

export const getStoredToken = (): string | null => {
  return localStorage.getItem(TOKEN_KEY);
};

export const setStoredToken = (token: string): void => {
  localStorage.setItem(TOKEN_KEY, token);
};

export const clearStoredToken = (): void => {
  localStorage.removeItem(TOKEN_KEY);
};

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});
  
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const fullUrl = getApiUrl(endpoint);
  const response = await fetch(fullUrl, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    clearStoredToken();
    if (window.location.pathname.startsWith('/dashboard')) {
      window.location.href = '/login?expired=true';
    }
  }

  if (!response.ok) {
    let errorData: any = {};
    try {
      errorData = await response.json();
    } catch {
      errorData = { message: `Request failed with status ${response.status}` };
    }
    const error = new Error(errorData.message || errorData.error || 'Request failed') as any;
    error.status = response.status;
    error.code = errorData.error;
    throw error;
  }

  return response.json();
}

export const api = {
  // Auth
  async login(teamIdOrEmail: string, password: string, email?: string) {
    const data = await request<{
      token: string;
      member: Member;
      team: TeamData;
    }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        teamId: teamIdOrEmail,
        identifier: teamIdOrEmail,
        email: email || (teamIdOrEmail.includes('@') ? teamIdOrEmail : undefined),
        password,
      }),
    });
    setStoredToken(data.token);
    return data;
  },

  async getSession() {
    return request<{ member: Member; team: TeamData }>('/api/auth/session');
  },

  async logout() {
    try {
      await request('/api/auth/logout', { method: 'POST' });
    } finally {
      clearStoredToken();
    }
  },

  // Team Leader Passcode Regeneration
  async regeneratePasscode() {
    return request<{ success: boolean; newPasscode: string; message: string }>(
      '/api/team/regenerate-passcode',
      { method: 'POST' }
    );
  },

  // Announcements
  async getAnnouncements() {
    return request<AnnouncementItem[]>('/api/announcements');
  },

  // Problem Statements
  async getProblemStatements() {
    return request<{
      statements: ProblemStatementItem[];
      selectedId: string | null;
      isLocked: boolean;
      lockedAt: string | null;
      isReleased?: boolean;
    }>('/api/problem-statements');
  },

  async selectProblemStatement(problemId: string) {
    return request<{
      success: boolean;
      selectedId: string;
      isLocked: boolean;
      lockedAt: string;
      statement: ProblemStatementItem;
    }>('/api/team/select-problem-statement', {
      method: 'POST',
      body: JSON.stringify({ problemId }),
    });
  },

  // Public Event Phases Status
  async getPublicPhases() {
    return request<PublicPhasesData>('/api/phases/status');
  },

  // Submissions
  async getSubmissionCurrent() {
    return request<{
      round: string;
      deadline: string;
      nextRound: string;
      portalUnlocked?: boolean;
      pdfEnabled?: boolean;
      submission: TeamData['submission'];
      problemStatement: ProblemStatementItem | null;
      isLeader: boolean;
    }>('/api/submission/current');
  },

  async saveDraft(payload: { figmaUrl: string; githubUrl: string; deployUrl: string; notes: string }) {
    return request<{ success: boolean; message: string; submission: TeamData['submission'] }>(
      '/api/submission/save-draft',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
  },

  async finalLock(payload: { figmaUrl: string; githubUrl: string; deployUrl: string; notes: string }) {
    return request<{ success: boolean; message: string; submission: TeamData['submission'] }>(
      '/api/submission/final-lock',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
  },

  async downloadReceipt(teamId: string) {
    const token = getStoredToken();
    const url = getApiUrl(`/api/submission/receipt${token ? `?token=${encodeURIComponent(token)}` : ''}`);
    
    // Trigger browser file download
    const res = await fetch(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Failed to download receipt');
    }

    const blob = await res.blob();
    const downloadUrl = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = `PixelRush_Receipt_${teamId}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(downloadUrl);
  },

  async downloadCertificate(teamId: string) {
    const token = getStoredToken();
    const url = getApiUrl('/api/team/certificate');

    const res = await fetch(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Certificates are not yet available.');
    }

    const blob = await res.blob();
    const downloadUrl = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = `PixelRush_Certificate_${teamId}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(downloadUrl);
  },

  // Mentor SOS
  async requestMentorHelp() {
    return request<{
      success: boolean;
      message: string;
      activeSos: TeamData['activeSos'];
      mentor: TeamData['assignedMentor'];
    }>('/api/mentor-help', { method: 'POST' });
  },

  async getMentorStatus() {
    return request<{
      activeSos: TeamData['activeSos'];
      mentor: TeamData['assignedMentor'];
    }>('/api/mentor-help/status');
  },

  async resolveMentorHelp() {
    return request<{
      success: boolean;
      message: string;
      activeSos: TeamData['activeSos'];
    }>('/api/mentor-help/resolve', { method: 'POST' });
  },
};
