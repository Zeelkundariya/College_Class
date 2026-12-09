import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { io } from 'socket.io-client';
import type { Socket } from 'socket.io-client';
import { api, getStoredToken, getSocketUrl } from '../services/api';
import type { Member, TeamData, AnnouncementItem } from '../services/api';

export interface DisqualifiedData {
  teamId: string;
  teamName: string;
  deskNumber?: string;
  reason: string;
  disqualifiedAt?: string;
}

interface AuthContextType {
  member: Member | null;
  team: TeamData | null;
  isAuthenticated: boolean;
  isLeader: boolean;
  isLoading: boolean;
  announcements: AnnouncementItem[];
  unreadCount: number;
  disqualifiedInfo: DisqualifiedData | null;
  login: (teamIdOrEmail: string, pass: string, email?: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
  markAnnouncementsRead: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [member, setMember] = useState<Member | null>(null);
  const [team, setTeam] = useState<TeamData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [readAnnouncements, setReadAnnouncements] = useState<Set<string>>(new Set());
  const [disqualifiedInfo, setDisqualifiedInfo] = useState<DisqualifiedData | null>(() => {
    const cached = localStorage.getItem('pixelrush_disqualified_info');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch {
        return null;
      }
    }
    return null;
  });

  const fetchAnnouncements = useCallback(async () => {
    try {
      const data = await api.getAnnouncements();
      setAnnouncements(Array.isArray(data) ? data : []);
    } catch {
      // Non-critical, ignore
    }
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const res = await api.getSession();
      setMember(res.member);
      setTeam(res.team);
      localStorage.removeItem('pixelrush_disqualified_info');
      setDisqualifiedInfo(null);
    } catch (err: unknown) {
      const errorObj = err as { error?: string; message?: string; teamId?: string; teamName?: string; deskNumber?: string; disqualifiedReason?: string };
      if (errorObj?.error === 'TEAM_DISQUALIFIED') {
        const info: DisqualifiedData = {
          teamId: errorObj.teamId || '',
          teamName: errorObj.teamName || '',
          deskNumber: errorObj.deskNumber || '',
          reason: errorObj.disqualifiedReason || errorObj.message || 'Administrative revocation by hackathon committee',
        };
        setDisqualifiedInfo(info);
        localStorage.setItem('pixelrush_disqualified_info', JSON.stringify(info));
      }
      setMember(null);
      setTeam(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial session check
  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  // Real-time Socket Listener for Disqualification Alert
  useEffect(() => {
    const socketUrl = getSocketUrl();
    let socket: Socket | null = null;
    try {
      socket = io(socketUrl, { transports: ['polling', 'websocket'], upgrade: true });
      if (team?.teamId) {
        socket.emit('join:team', team.teamId);
      }

      socket.on('team:disqualified', (payload: DisqualifiedData) => {
        if (!team || payload.teamId === team.teamId) {
          setDisqualifiedInfo(payload);
          localStorage.setItem('pixelrush_disqualified_info', JSON.stringify(payload));
        }
      });
    } catch {
      // Socket fallback
    }

    return () => {
      socket?.disconnect();
    };
  }, [team?.teamId]);

  // Polling announcements every 60s when logged in
  useEffect(() => {
    if (!member) return;
    fetchAnnouncements();
    const interval = setInterval(fetchAnnouncements, 60000);
    return () => clearInterval(interval);
  }, [member, fetchAnnouncements]);

  const login = async (teamIdOrEmail: string, pass: string, email?: string) => {
    setIsLoading(true);
    try {
      const res = await api.login(teamIdOrEmail, pass, email);
      setMember(res.member);
      setTeam(res.team);
      localStorage.removeItem('pixelrush_disqualified_info');
      setDisqualifiedInfo(null);
      await fetchAnnouncements();
    } catch (err: unknown) {
      const errorObj = err as { error?: string; message?: string; teamId?: string; teamName?: string; deskNumber?: string; disqualifiedReason?: string };
      if (errorObj?.error === 'TEAM_DISQUALIFIED') {
        const info: DisqualifiedData = {
          teamId: errorObj.teamId || teamIdOrEmail,
          teamName: errorObj.teamName || teamIdOrEmail,
          deskNumber: errorObj.deskNumber || '',
          reason: errorObj.disqualifiedReason || errorObj.message || 'Administrative revocation by hackathon committee',
        };
        setDisqualifiedInfo(info);
        localStorage.setItem('pixelrush_disqualified_info', JSON.stringify(info));
      }
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    await api.logout();
    localStorage.removeItem('pixelrush_disqualified_info');
    setDisqualifiedInfo(null);
    setMember(null);
    setTeam(null);
  };

  const markAnnouncementsRead = () => {
    if (announcements.length > 0) {
      const newRead = new Set(readAnnouncements);
      announcements.forEach((a) => newRead.add(a.id));
      setReadAnnouncements(newRead);
      setUnreadCount(0);
    }
  };

  const isLeader = member?.role === 'LEADER';
  const isAuthenticated = !!member && !!getStoredToken();

  return (
    <AuthContext.Provider
      value={{
        member,
        team,
        isAuthenticated,
        isLeader,
        isLoading,
        announcements,
        unreadCount,
        disqualifiedInfo,
        login,
        logout,
        refreshSession,
        markAnnouncementsRead,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
