import React, { createContext, useContext, useEffect, useState, } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
// ============================================================
// STORAGE KEY
// ============================================================
const REPORTS_STORAGE_KEY = "@student_mobile_app_reports";
// ============================================================
// CREATE CONTEXT
// ============================================================
const ReportsContext = createContext({
    reports: [],
    loading: true,
    addReport: async (report) => {
        return {
            id: "",
            title: report.title,
            description: report.description,
            category: report.category,
            location: report.location,
            priority: report.priority,
            status: report.status,
            image: report.image,
            createdAt: "",
        };
    },
    deleteReport: async () => { },
    clearReports: async () => { },
});
// ============================================================
// REPORTS PROVIDER
// ============================================================
export default function ReportsProvider({ children, }) {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    // ============================================================
    // LOAD REPORTS WHEN APP STARTS
    // ============================================================
    useEffect(() => {
        loadReports();
    }, []);
    // ============================================================
    // LOAD REPORTS
    // ============================================================
    const loadReports = async () => {
        try {
            const savedReports = await AsyncStorage.getItem(REPORTS_STORAGE_KEY);
            if (savedReports) {
                const data = JSON.parse(savedReports);
                setReports(data);
            }
        }
        catch (error) {
            console.log("Error loading reports:", error);
        }
        setLoading(false);
    };
    // ============================================================
    // SAVE REPORTS
    // ============================================================
    const saveReports = async (data) => {
        try {
            await AsyncStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(data));
        }
        catch (error) {
            console.log("Error saving reports:", error);
        }
    };
    // ============================================================
    // ADD REPORT
    // ============================================================
    const addReport = async (report) => {
        const newReport = {
            id: Date.now().toString(),
            title: report.title,
            description: report.description,
            category: report.category,
            location: report.location,
            priority: report.priority,
            status: report.status,
            image: report.image,
            createdAt: new Date().toISOString(),
        };
        const newReports = [
            newReport,
            ...reports,
        ];
        setReports(newReports);
        await saveReports(newReports);
        return newReport;
    };
    // ============================================================
    // DELETE REPORT
    // ============================================================
    const deleteReport = async (id) => {
        const newReports = reports.filter((report) => report.id !== id);
        setReports(newReports);
        await saveReports(newReports);
    };
    // ============================================================
    // CLEAR ALL REPORTS
    // ============================================================
    const clearReports = async () => {
        setReports([]);
        await AsyncStorage.removeItem(REPORTS_STORAGE_KEY);
    };
    // ============================================================
    // PROVIDER
    // ============================================================
    return (<ReportsContext.Provider value={{
            reports,
            loading,
            addReport,
            deleteReport,
            clearReports,
        }}>
      {children}
    </ReportsContext.Provider>);
}
// ============================================================
// USE REPORTS
// ============================================================
export function useReports() {
    return useContext(ReportsContext);
}
