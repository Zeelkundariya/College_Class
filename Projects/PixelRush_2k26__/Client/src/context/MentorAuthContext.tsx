import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { io } from 'socket.io-client';
import type { Socket } from 'socket.io-client';
import { getSocketUrl } from '../services/api';
import {
  mentorAuthApi,
  mentorSosApi,
  getStoredMentorToken,
  setStoredMentorToken,
  clearStoredMentorToken,
} from '../services/mentorApi';
import type { MentorProfile, HelpTicket } from '../services/mentorApi';
import { playSosChime, startTabFlasher, stopTabFlasher } from '../services/soundAlert';

interface MentorAuthContextType {
  mentor: MentorProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  activeTicketsCount: number;
  socket: Socket | null;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  refreshQueueCount: () => Promise<void>;
}

const MentorAuthContext = createContext<MentorAuthContextType | undefined>(undefined);

export const MentorAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mentor, setMentor] = useState<MentorProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeTicketsCount, setActiveTicketsCount] = useState<number>(0);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  const refreshQueueCount = useCallback(async () => {
    try {
      const data = await mentorSosApi.getQueue();
      const openCount = (data.counts.pending || 0) + (data.counts.claimed || 0) + (data.counts.enRoute || 0);
      setActiveTicketsCount(openCount);
      if (openCount > 0) {
        startTabFlasher(openCount);
      } else {
        stopTabFlasher();
      }
    } catch {
      // Ignore background count errors
    }
  }, []);

  // Validate existing mentor session on boot
  useEffect(() => {
    const initSession = async () => {
      const token = getStoredMentorToken();
      if (!token) {
        setIsLoading(false);
        return;
      }
      try {
        const { mentor: profile } = await mentorAuthApi.getSession();
        setMentor(profile);
        refreshQueueCount();
      } catch {
        clearStoredMentorToken();
        setMentor(null);
      } finally {
        setIsLoading(false);
      }
    };

    initSession();
  }, [refreshQueueCount]);

  // Manage Socket.io connection for mentors
  useEffect(() => {
    if (!mentor) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      stopTabFlasher();
      return;
    }

    // Connect to backend Socket.io
    const newSocket = io(getSocketUrl(), {
      path: '/socket.io',
      transports: ['polling', 'websocket'],
      upgrade: true,
    });

    newSocket.on('connect', () => {
      newSocket.emit('join:mentors');
    });

    newSocket.on('sos:new', (_ticket: HelpTicket) => {
      playSosChime();
      refreshQueueCount();
    });

    newSocket.on('sos:updated', () => {
      refreshQueueCount();
    });

    newSocket.on('sos:status', () => {
      refreshQueueCount();
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [mentor, refreshQueueCount]);

  const login = async (email: string, password: string) => {
    const data = await mentorAuthApi.login(email, password);
    setStoredMentorToken(data.token);
    setMentor(data.mentor);
    refreshQueueCount();
  };

  const logout = async () => {
    try {
      await mentorAuthApi.logout();
    } catch {
      // Clean up locally regardless
    }
    clearStoredMentorToken();
    setMentor(null);
    stopTabFlasher();
    if (socket) {
      socket.disconnect();
      setSocket(null);
    }
  };

  const openDrawer = () => setIsDrawerOpen(true);
  const closeDrawer = () => setIsDrawerOpen(false);
  const toggleDrawer = () => setIsDrawerOpen((prev) => !prev);

  const value = useMemo(
    () => ({
      mentor,
      isAuthenticated: !!mentor,
      isLoading,
      login,
      logout,
      activeTicketsCount,
      socket,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      refreshQueueCount,
    }),
    [mentor, isLoading, activeTicketsCount, socket, isDrawerOpen, refreshQueueCount]
  );

  return <MentorAuthContext.Provider value={value}>{children}</MentorAuthContext.Provider>;
};

export const useMentorAuth = (): MentorAuthContextType => {
  const context = useContext(MentorAuthContext);
  if (!context) {
    throw new Error('useMentorAuth must be used within a MentorAuthProvider');
  }
  return context;
};
