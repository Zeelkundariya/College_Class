import AsyncStorage from "@react-native-async-storage/async-storage";

// ============================================================
// API BASE URL
// Your machine's active Wi-Fi IPv4 address for local network access
// ============================================================
export const API_BASE_URL = "http://192.168.1.70:5000/api";

const TOKEN_KEY = "@student_app_jwt_token";

// ============================================================
// TOKEN HELPERS
// ============================================================
export const getStoredToken = async () => {
  try {
    return await AsyncStorage.getItem(TOKEN_KEY);
  } catch (error) {
    console.log("Error getting token:", error);
    return null;
  }
};

export const setStoredToken = async (token) => {
  try {
    if (token) {
      await AsyncStorage.setItem(TOKEN_KEY, token);
    } else {
      await AsyncStorage.removeItem(TOKEN_KEY);
    }
  } catch (error) {
    console.log("Error setting token:", error);
  }
};

export const removeStoredToken = async () => {
  try {
    await AsyncStorage.removeItem(TOKEN_KEY);
  } catch (error) {
    console.log("Error removing token:", error);
  }
};

// ============================================================
// CORE REQUEST HELPER
// ============================================================
export async function apiRequest(endpoint, options = {}) {
  try {
    const token = await getStoredToken();

    const headers = {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errorMessage =
        data.message ||
        (data.errors && data.errors[0]?.message) ||
        `Request failed with status ${response.status}`;
      return {
        success: false,
        message: errorMessage,
      };
    }

    return {
      success: true,
      data: data.data !== undefined ? data.data : data,
      message: data.message,
    };
  } catch (error) {
    console.log(`API Error on ${endpoint}:`, error.message);
    return {
      success: false,
      message:
        "Unable to connect to backend server. Make sure the server is running on the same Wi-Fi.",
    };
  }
}

// ============================================================
// AUTH API
// ============================================================
export const authApi = {
  login: async (email, password) => {
    return await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  register: async (name, email, password) => {
    return await apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    });
  },

  getMe: async () => {
    return await apiRequest("/auth/me", {
      method: "GET",
    });
  },
};

// ============================================================
// REPORTS API
// ============================================================
export const reportsApi = {
  getMyReports: async () => {
    return await apiRequest("/reports/me", {
      method: "GET",
    });
  },

  getAllReports: async () => {
    return await apiRequest("/reports", {
      method: "GET",
    });
  },

  createReport: async (reportData) => {
    return await apiRequest("/reports", {
      method: "POST",
      body: JSON.stringify(reportData),
    });
  },

  deleteReport: async (id) => {
    return await apiRequest(`/reports/${id}`, {
      method: "DELETE",
    });
  },

  addComment: async (id, message, senderName, senderRole) => {
    return await apiRequest(`/reports/${id}/comments`, {
      method: "POST",
      body: JSON.stringify({ message, senderName, senderRole }),
    });
  },
};

// ============================================================
// EMERGENCY API
// ============================================================
export const emergencyApi = {
  getContacts: async () => {
    return await apiRequest("/emergency", {
      method: "GET",
    });
  },

  sendSos: async (sosData) => {
    return await apiRequest("/emergency/sos", {
      method: "POST",
      body: JSON.stringify(sosData),
    });
  },
};

// ============================================================
// NOTIFICATIONS API
// ============================================================
export const notificationsApi = {
  getMyNotifications: async () => {
    return await apiRequest("/notifications/me", {
      method: "GET",
    });
  },

  markAsRead: async (id) => {
    return await apiRequest(`/notifications/${id}/read`, {
      method: "PATCH",
    });
  },

  markAllAsRead: async () => {
    return await apiRequest("/notifications/read-all", {
      method: "PATCH",
    });
  },
};

// ============================================================
// ANNOUNCEMENTS & CAMPUS BULLETINS API
// ============================================================
export const announcementsApi = {
  getAll: async () => {
    return await apiRequest("/announcements", {
      method: "GET",
    });
  },
};

// ============================================================
// LOST & FOUND API
// ============================================================
export const lostFoundApi = {
  getAll: async (type = null, category = null) => {
    let url = "/lost-found?";
    if (type) url += `type=${type}&`;
    if (category && category !== "All") url += `category=${encodeURIComponent(category)}&`;
    return await apiRequest(url, {
      method: "GET",
    });
  },

  create: async (data) => {
    return await apiRequest("/lost-found", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  claim: async (id) => {
    return await apiRequest(`/lost-found/${id}/claim`, {
      method: "PATCH",
    });
  },
};
