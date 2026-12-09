import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { authApi, setStoredToken, removeStoredToken, getStoredToken } from "../constants/api";

const USER_STORAGE_KEY = "@student_app_user";

// ============================================================
// CREATE AUTH CONTEXT
// ============================================================
const AuthContext = createContext({
  user: null,
  loading: true,
  login: async () => ({ success: false }),
  register: async () => ({ success: false }),
  logout: async () => {},
});

// ============================================================
// AUTH PROVIDER
// ============================================================
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkAuthSession = async () => {
    try {
      const token = await getStoredToken();
      const cachedUser = await AsyncStorage.getItem(USER_STORAGE_KEY);

      if (cachedUser) {
        setUser(JSON.parse(cachedUser));
      }

      if (token) {
        const response = await authApi.getMe();
        if (response.success && response.data?.user) {
          setUser(response.data.user);
          await AsyncStorage.setItem(
            USER_STORAGE_KEY,
            JSON.stringify(response.data.user)
          );
        }
      }
    } catch (error) {
      console.log("Auth session check error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Check saved session on app load
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    checkAuthSession();
  }, []);

  // ============================================================
  // LOGIN
  // ============================================================
  const login = async (email, password) => {
    try {
      const response = await authApi.login(email, password);

      if (response.success && response.data) {
        const userData = response.data.user;
        const token = response.data.token;

        setUser(userData);
        await setStoredToken(token);
        await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));

        return { success: true };
      } else {
        return {
          success: false,
          message: response.message || "Invalid email or password",
        };
      }
    } catch (error) {
      console.log("Login error:", error);
      return {
        success: false,
        message: "Failed to connect to backend server.",
      };
    }
  };

  // ============================================================
  // REGISTER
  // ============================================================
  const register = async (name, email, password) => {
    try {
      const response = await authApi.register(name, email, password);

      if (response.success && response.data) {
        const userData = response.data.user;
        const token = response.data.token;

        setUser(userData);
        await setStoredToken(token);
        await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));

        return { success: true };
      } else {
        return {
          success: false,
          message: response.message || "Failed to create account",
        };
      }
    } catch (error) {
      console.log("Register error:", error);
      return {
        success: false,
        message: "Failed to connect to backend server.",
      };
    }
  };

  // ============================================================
  // LOGOUT
  // ============================================================
  const logout = async () => {
    try {
      setUser(null);
      await removeStoredToken();
      await AsyncStorage.removeItem(USER_STORAGE_KEY);
    } catch (error) {
      console.log("Logout error:", error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ============================================================
// USE AUTH HOOK
// ============================================================
export function useAuth() {
  return useContext(AuthContext);
}
