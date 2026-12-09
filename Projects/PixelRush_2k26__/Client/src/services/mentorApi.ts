// Mentor API Client for PixelRush
// Communicates with /api/mentor/* and manages mentor session tokens in localStorage

import { getApiUrl } from './api';

export interface MentorProfile {
  mentorId: string;
  name: string;
  email: string;
  track: string;
  university?: 'SU' | 'Swarnim' | string;
  zone?: string;
  avatar?: string;
  assignedTeams?: string[];
}

export interface HelpTicket {
  ticketId: string;
  teamId: string;
  teamName: string;
  deskNumber: string;
  callerName: string;
  status: 'PENDING' | 'CLAIMED' | 'EN_ROUTE' | 'RESOLVED';
  claimedBy?: {
    mentorId: string;
    mentorName: string;
  } | null;
  requestedAt: string;
  enRouteAt?: string | null;
  resolvedAt?: string | null;
  resolvedBy?: {
    mentorId?: string;
    mentorName?: string;
    role: 'MENTOR' | 'STUDENT_LEADER';
  } | null;
  notes?: string;
}

export interface Round1Scores {
  technicalArchitecture?: number;
  problemUnderstanding?: number;
  wireframesFigma?: number;
  milestonePacing?: number;
}

export interface Round2Scores {
  codeQualityStructure?: number;
  coreLogicIntegration?: number;
  gitHygieneCommits?: number;
  midwayProgressFeasibility?: number;
}

export interface Round3Scores {
  presentationClarity?: number;
  featureCompleteness?: number;
  uiPolishUxPolish?: number;
  innovationEdge?: number;
}

export interface EvaluationRound<T = Record<string, number>> {
  scores: T;
  totalScore: number;
  notes?: string;
  isLocked: boolean;
  lockedAt?: string | null;
  evaluatedBy?: {
    mentorId: string;
    mentorName: string;
  } | null;
}

export interface TeamEvaluationData {
  teamId: string;
  teamName: string;
  track: string;
  deskNumber: string;
  activeRounds?: {
    round1: boolean;
    round2: boolean;
    round3: boolean;
  };
  scores: {
    round1: EvaluationRound<Round1Scores>;
    round2: EvaluationRound<Round2Scores>;
    round3: EvaluationRound<Round3Scores>;
    grandTotal: number;
  };
}

export interface TeamDirectoryItem {
  teamId: string;
  teamName: string;
  deskNumber: string;
  track: string;
  problemStatementId?: string | null;
  memberCount: number;
  assignedMentor: {
    name: string;
    track: string;
  };
  submission: {
    figmaUrl?: string;
    githubUrl?: string;
    deployUrl?: string;
    isDraft?: boolean;
    isLocked?: boolean;
  };
  activeSos: {
    status: 'NONE' | 'PENDING' | 'ON_THE_WAY' | 'RESOLVED';
    requestedAt?: string;
  };
  scores: {
    round1Total: number;
    round2Total: number;
    round3Total: number;
    grandTotal: number;
    r1Locked: boolean;
    r2Locked: boolean;
    r3Locked: boolean;
  };
  flagsCount: number;
}

export interface TeamDetailData {
  teamId: string;
  teamName: string;
  deskNumber: string;
  track: string;
  problemStatementId?: string | null;
  members: Array<{
    name: string;
    email: string;
    github: string;
    role: 'LEADER' | 'MEMBER';
  }>;
  assignedMentor: {
    name: string;
    track: string;
  };
  submission?: {
    figmaUrl?: string;
    githubUrl?: string;
    deployUrl?: string;
    notes?: string;
    isDraft?: boolean;
    isLocked?: boolean;
    receiptCode?: string;
    submittedAt?: string;
  };
  scores: {
    round1: EvaluationRound<Round1Scores>;
    round2: EvaluationRound<Round2Scores>;
    round3: EvaluationRound<Round3Scores>;
    grandTotal: number;
  };
  flags: Array<{
    flagId: string;
    mentorId: string;
    mentorName: string;
    reason: string;
    details?: string;
    flaggedAt: string;
  }>;
}

export interface LeaderboardEntry {
  rank: number;
  teamId: string;
  teamName: string;
  university?: 'SU' | 'Swarnim' | string;
  track: string;
  deskNumber: string;
  round1Total: number;
  round1Locked: boolean;
  round2Total: number;
  round2Locked: boolean;
  round3Total: number;
  round3Locked: boolean;
  grandTotal: number;
  status: 'COMPLETE' | 'IN_PROGRESS' | 'PENDING';
}

const MENTOR_TOKEN_KEY = 'pixelrush_mentor_token';

export const getStoredMentorToken = (): string | null => {
  return localStorage.getItem(MENTOR_TOKEN_KEY);
};

export const setStoredMentorToken = (token: string): void => {
  localStorage.setItem(MENTOR_TOKEN_KEY, token);
};

export const clearStoredMentorToken = (): void => {
  localStorage.removeItem(MENTOR_TOKEN_KEY);
};

async function mentorRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredMentorToken();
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
    clearStoredMentorToken();
    if (window.location.pathname.startsWith('/pixelmento/dashboard') || window.location.pathname.startsWith('/mentor/dashboard')) {
      window.location.href = '/pixelmento/login?expired=true';
    }
  }

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    const message = errorBody.error || errorBody.message || `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return response.json();
}

// ── Auth Endpoints ─────────────────────────────────────────────
export const mentorAuthApi = {
  login: (email: string, password: string): Promise<{ token: string; mentor: MentorProfile }> => {
    return mentorRequest<{ token: string; mentor: MentorProfile }>('/api/mentor/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  getSession: (): Promise<{ mentor: MentorProfile }> => {
    return mentorRequest<{ mentor: MentorProfile }>('/api/mentor/auth/session');
  },

  logout: (): Promise<{ message: string }> => {
    return mentorRequest<{ message: string }>('/api/mentor/auth/logout', {
      method: 'POST',
    });
  },
};

// ── SOS Queue Endpoints ────────────────────────────────────────
export const mentorSosApi = {
  getQueue: (status?: string): Promise<{ tickets: HelpTicket[]; counts: { pending: number; claimed: number; enRoute: number; resolved: number } }> => {
    const url = status ? `/api/mentor/sos/queue?status=${encodeURIComponent(status)}` : '/api/mentor/sos/queue';
    return mentorRequest(url);
  },

  claimTicket: (ticketId: string): Promise<{ message: string; ticket: HelpTicket }> => {
    return mentorRequest(`/api/mentor/sos/${encodeURIComponent(ticketId)}/claim`, {
      method: 'POST',
    });
  },

  markEnRoute: (ticketId: string): Promise<{ message: string; ticket: HelpTicket }> => {
    return mentorRequest(`/api/mentor/sos/${encodeURIComponent(ticketId)}/en-route`, {
      method: 'POST',
    });
  },

  resolveTicket: (ticketId: string, notes?: string): Promise<{ message: string; ticket: HelpTicket }> => {
    return mentorRequest(`/api/mentor/sos/${encodeURIComponent(ticketId)}/resolve`, {
      method: 'POST',
      body: JSON.stringify({ notes }),
    });
  },
};

// ── 3-Round Evaluation Endpoints ──────────────────────────────
export const mentorEvalApi = {
  getTeamScores: (teamId: string): Promise<TeamEvaluationData> => {
    return mentorRequest<TeamEvaluationData>(`/api/mentor/evaluate/${encodeURIComponent(teamId)}`);
  },

  saveDraft: (
    teamId: string,
    roundNumber: number,
    scores: Round1Scores | Round2Scores | Round3Scores,
    notes?: string
  ): Promise<{ message: string; round: EvaluationRound; grandTotal: number }> => {
    return mentorRequest(`/api/mentor/evaluate/${encodeURIComponent(teamId)}/draft`, {
      method: 'POST',
      body: JSON.stringify({ roundNumber, scores, notes }),
    });
  },

  lockRound: (
    teamId: string,
    roundNumber: number,
    scores: Round1Scores | Round2Scores | Round3Scores,
    notes?: string
  ): Promise<{ message: string; round: EvaluationRound; grandTotal: number }> => {
    return mentorRequest(`/api/mentor/evaluate/${encodeURIComponent(teamId)}/lock`, {
      method: 'POST',
      body: JSON.stringify({ roundNumber, scores, notes }),
    });
  },
};

// ── Floor Directory & Inspection ──────────────────────────────
export const mentorTeamsApi = {
  getTeams: (track?: string, search?: string): Promise<{ teams: TeamDirectoryItem[]; total: number }> => {
    const params = new URLSearchParams();
    if (track && track !== 'ALL') params.set('track', track);
    if (search) params.set('search', search);
    const qs = params.toString();
    return mentorRequest(`/api/mentor/teams${qs ? `?${qs}` : ''}`);
  },

  getTeamDetails: (teamId: string): Promise<TeamDetailData> => {
    return mentorRequest<TeamDetailData>(`/api/mentor/teams/${encodeURIComponent(teamId)}/details`);
  },

  flagViolation: (
    teamId: string,
    reason: string,
    details?: string
  ): Promise<{ message: string; flags: TeamDetailData['flags'] }> => {
    return mentorRequest(`/api/mentor/teams/${encodeURIComponent(teamId)}/flag`, {
      method: 'POST',
      body: JSON.stringify({ reason, details }),
    });
  },
};

// ── Leaderboard ───────────────────────────────────────────────
export const mentorLeaderboardApi = {
  getLeaderboard: (): Promise<{ leaderboard: LeaderboardEntry[]; lastUpdated: string }> => {
    return mentorRequest<{ leaderboard: LeaderboardEntry[]; lastUpdated: string }>('/api/mentor/leaderboard');
  },
};
