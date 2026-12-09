import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { reportsApi } from "../constants/api";

const REPORTS_STORAGE_KEY = "@student_mobile_app_reports";

// ============================================================
// CREATE CONTEXT
// ============================================================
const ReportsContext = createContext({
  reports: [],
  loading: true,
  loadReports: async () => {},
  addReport: async () => {},
  deleteReport: async () => {},
  clearReports: async () => {},
});

// Helper to normalize MongoDB report object to match frontend expectations
const normalizeReport = (item) => ({
  id: item._id || item.id || Date.now().toString(),
  _id: item._id || item.id,
  title: item.title,
  description: item.description,
  category: item.category,
  location: item.location,
  priority: item.priority
    ? item.priority.charAt(0).toUpperCase() + item.priority.slice(1)
    : "Medium",
  status: item.status
    ? item.status === "in-progress"
      ? "In Progress"
      : item.status.charAt(0).toUpperCase() + item.status.slice(1)
    : "Pending",
  image: item.image || null,
  comments: Array.isArray(item.comments) ? item.comments : [],
  createdAt: item.createdAt || new Date().toISOString(),
});

// ============================================================
// REPORTS PROVIDER
// ============================================================
export default function ReportsProvider({ children }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  // ============================================================
  // LOAD REPORTS
  // ============================================================
  const loadReports = async () => {
    setLoading(true);

    // 1. Try to fetch from live backend
    try {
      const response = await reportsApi.getAllReports();

      if (response.success && Array.isArray(response.data)) {
        const normalized = response.data.map(normalizeReport);
        setReports(normalized);
        await AsyncStorage.setItem(
          REPORTS_STORAGE_KEY,
          JSON.stringify(normalized)
        );
        setLoading(false);
        return;
      }
    } catch (apiError) {
      console.log("Backend reports fetch failed, falling back to cache:", apiError);
    }

    // 2. Fallback to cached storage if backend is unavailable or offline
    try {
      const savedReports = await AsyncStorage.getItem(REPORTS_STORAGE_KEY);
      if (savedReports) {
        setReports(JSON.parse(savedReports));
      }
    } catch (cacheError) {
      console.log("Error reading cached reports:", cacheError);
    }

    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadReports();
  }, []);

  // ============================================================
  // ADD REPORT
  // ============================================================
  const addReport = async (report) => {
    const payload = {
      title: report.title,
      description: report.description,
      category: report.category || "Other",
      location: report.location || "Campus",
      priority: (report.priority || "Medium").toLowerCase(),
      image: report.image || null,
    };

    let createdReport = null;

    // 1. Send to Backend
    try {
      const response = await reportsApi.createReport(payload);

      if (response.success && response.data) {
        createdReport = normalizeReport(response.data);
      }
    } catch (error) {
      console.log("Failed to post report to backend:", error);
    }

    // 2. If backend response succeeded, use it; otherwise create local fallback
    if (!createdReport) {
      createdReport = {
        id: Date.now().toString(),
        ...report,
        createdAt: new Date().toISOString(),
      };
    }

    const updated = [createdReport, ...reports];
    setReports(updated);

    try {
      await AsyncStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.log("Error caching reports:", e);
    }

    return createdReport;
  };

  // ============================================================
  // DELETE REPORT
  // ============================================================
  const deleteReport = async (id) => {
    // Optimistic UI update
    const updated = reports.filter((r) => r.id !== id && r._id !== id);
    setReports(updated);

    try {
      await AsyncStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(updated));
      await reportsApi.deleteReport(id);
    } catch (error) {
      console.log("Error deleting report:", error);
    }
  };

  // ============================================================
  // CLEAR ALL
  // ============================================================
  const clearReports = async () => {
    setReports([]);
    await AsyncStorage.removeItem(REPORTS_STORAGE_KEY);
  };

  // ============================================================
  // ADD COMMENT TO REPORT TIMELINE
  // ============================================================
  const addComment = async (id, message, senderName, senderRole) => {
    const newComment = {
      _id: Date.now().toString(),
      senderName: senderName || "Campus Student",
      senderRole: senderRole || "Student",
      message: message.trim(),
      createdAt: new Date().toISOString(),
    };

    // Optimistic UI update
    const updated = reports.map((r) => {
      if (r.id === id || r._id === id) {
        return {
          ...r,
          comments: [...(r.comments || []), newComment],
        };
      }
      return r;
    });
    setReports(updated);

    try {
      await AsyncStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(updated));
      await reportsApi.addComment(id, message, senderName, senderRole);
    } catch (error) {
      console.log("Error adding comment:", error);
    }

    return newComment;
  };

  return (
    <ReportsContext.Provider
      value={{
        reports,
        loading,
        loadReports,
        addReport,
        deleteReport,
        clearReports,
        addComment,
      }}
    >
      {children}
    </ReportsContext.Provider>
  );
}

// ============================================================
// USE REPORTS HOOK
// ============================================================
export function useReports() {
  return useContext(ReportsContext);
}
