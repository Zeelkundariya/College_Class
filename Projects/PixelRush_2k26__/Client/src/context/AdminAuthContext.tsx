import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  adminApi,
  getStoredAdminToken,
  getStoredAdminData,
  clearStoredAdminToken,
} from '../services/adminApi';
import type { AdminProfile } from '../services/adminApi';

interface AdminAuthContextType {
  admin: AdminProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [admin, setAdmin] = useState<AdminProfile | null>(getStoredAdminData());
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(!!getStoredAdminToken());
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshSession = async () => {
    const token = getStoredAdminToken();
    if (!token) {
      setAdmin(null);
      setIsAuthenticated(false);
      setIsLoading(false);
      return;
    }

    try {
      const res = await adminApi.verifySession();
      setAdmin(res.admin);
      setIsAuthenticated(true);
    } catch {
      clearStoredAdminToken();
      setAdmin(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshSession();
  }, []);

  const login = async (email: string, pass: string) => {
    const res = await adminApi.login(email, pass);
    setAdmin(res.admin);
    setIsAuthenticated(true);
  };

  const logout = async () => {
    try {
      await adminApi.logout();
    } catch {
      // Ignore network errors on logout
    } finally {
      clearStoredAdminToken();
      setAdmin(null);
      setIsAuthenticated(false);
    }
  };

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        isAuthenticated,
        isLoading,
        login,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = (): AdminAuthContextType => {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return ctx;
};
